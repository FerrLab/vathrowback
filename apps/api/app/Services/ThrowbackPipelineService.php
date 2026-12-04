<?php

namespace App\Services;

use App\Enum\Throwback\Status;
use App\Models\Throwback;
use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/**
 * The pipeline of recaps as the dashboard shows it: how many recaps are in each stage, how
 * long a recap spends in each one, and how long members wait.
 *
 * Read-only. The times come from the moments Throwback::enter() keeps for each stage, so only
 * recaps that went through the pipeline since those are recorded count for the averages.
 */
class ThrowbackPipelineService
{
    /** The averages are worked out from this many of the recaps delivered last. */
    public const SAMPLE = 50;

    /**
     * A recap that has been in one stage for longer than this is stuck. Ten minutes is also
     * when the web app stops waiting and tells the member something went wrong.
     */
    public const STUCK_AFTER_SECONDS = 600;

    public function __construct(private QueuePaceService $pace) {}

    /**
     * @return array{
     *     stages: array<int, array{status: Status, count: int, average_seconds: ?float, share: ?float, oldest_seconds: ?int, stuck: bool}>,
     *     in_flight: int,
     *     waiting: int,
     *     working: int,
     *     timing: array{sample: int, total_seconds: ?float, waiting_seconds: ?float},
     *     estimate: array{ahead: int, seconds_per_position: float, measured: bool, seconds: float},
     *     delivered: array{year: int, last_hour: int, last_day: int, last_seconds_ago: ?int},
     * }
     */
    public function snapshot(): array
    {
        $now = now();
        $counts = $this->counts();
        $sample = $this->sample();
        $averages = $this->averageSeconds($sample);
        $total = $averages?->sum();

        $stages = collect(Status::inFlight())->map(function (Status $status) use ($now, $counts, $averages, $total) {
            $oldest = $counts[$status->value] > 0 ? $this->oldestSeconds($status, $now) : null;
            $average = $averages?->get($status->value);

            return [
                'status' => $status,
                'count' => $counts[$status->value],
                'average_seconds' => $average,
                // The stage's part of the whole time, for the bar. Null while nothing is measured.
                'share' => $total > 0 ? $average / $total : null,
                'oldest_seconds' => $oldest,
                'stuck' => $oldest !== null && $oldest > self::STUCK_AFTER_SECONDS,
            ];
        });

        $waiting = $stages->filter(fn (array $stage) => $stage['status']->isWaiting());
        $pace = $this->pace->summary();
        // The members a new request would stand behind: this year's recaps only, as in the
        // queue the web app shows. The stages above also count last year's recaps, which are
        // built for members who had none.
        $ahead = Throwback::query()->forCurrentYear()->whereIn('status', [Status::CREATED, Status::QUEUED])->count();

        return [
            'stages' => $stages->all(),
            'in_flight' => $stages->sum('count'),
            'waiting' => $waiting->sum('count'),
            'working' => $stages->sum('count') - $waiting->sum('count'),
            'timing' => [
                'sample' => $sample->count(),
                'total_seconds' => $total,
                'waiting_seconds' => $averages ? $waiting->sum('average_seconds') : null,
            ],
            'estimate' => [
                'ahead' => $ahead,
                'seconds_per_position' => $pace['seconds_per_position'],
                'measured' => $pace['measured'],
                'seconds' => $ahead * $pace['seconds_per_position'],
            ],
            'delivered' => $this->delivered($now),
        ];
    }

    /**
     * How long a recap takes from the member's request to its delivery, on average over the
     * recaps delivered last. Null while none has been measured.
     */
    public function averageDeliverySeconds(): ?float
    {
        return $this->averageSeconds($this->sample())?->sum();
    }

    /**
     * How many recaps are in each stage before the delivery, by status. Every stage is there,
     * also with none.
     *
     * @return array<string, int>
     */
    private function counts(): array
    {
        $found = Throwback::query()->toBase()
            ->selectRaw('status, count(*) as total')
            ->whereIn('status', array_column(Status::inFlight(), 'value'))
            ->groupBy('status')
            ->pluck('total', 'status');

        return collect(Status::inFlight())
            ->mapWithKeys(fn (Status $status) => [$status->value => (int) ($found[$status->value] ?? 0)])
            ->all();
    }

    /**
     * For how long the recap that entered the stage first has been in it.
     *
     * A recap that reached the stage before the times were recorded counts from its request.
     */
    private function oldestSeconds(Status $status, CarbonInterface $now): ?int
    {
        $column = $status->enteredAtColumn();

        $since = Throwback::query()->toBase()
            ->where('status', $status->value)
            ->selectRaw("min(coalesce({$column}, created_at)) as since")
            ->value('since');

        return $since === null ? null : max(0, (int) ($now->getTimestamp() - Carbon::parse($since)->getTimestamp()));
    }

    /**
     * The average time in each stage, by status, over the sample. Null while the sample is empty.
     *
     * @param  Collection<int, Throwback>  $sample
     * @return Collection<string, float>|null
     */
    private function averageSeconds(Collection $sample): ?Collection
    {
        if ($sample->isEmpty()) {
            return null;
        }

        return collect(Status::inFlight())->mapWithKeys(function (Status $status, int $index) use ($sample) {
            // A stage ends where the next one starts; the last one ends at the delivery.
            $next = Status::inFlight()[$index + 1] ?? Status::DONE;

            return [$status->value => (float) $sample->avg(fn (Throwback $throwback) => max(
                0,
                $throwback->{$next->enteredAtColumn()}->getTimestamp() - $throwback->{$status->enteredAtColumn()}->getTimestamp(),
            ))];
        });
    }

    /**
     * The recaps delivered last that have the time of every stage.
     *
     * @return Collection<int, Throwback>
     */
    private function sample(): Collection
    {
        return Throwback::query()
            ->whereNotNull('queued_at')
            ->whereNotNull('fetching_at')
            ->whereNotNull('building_at')
            ->whereNotNull('delivered_at')
            ->orderByDesc('delivered_at')
            ->orderByDesc('id')
            ->limit(self::SAMPLE)
            ->get(['id', 'created_at', 'queued_at', 'fetching_at', 'building_at', 'delivered_at']);
    }

    /**
     * @return array{year: int, last_hour: int, last_day: int, last_seconds_ago: ?int}
     */
    private function delivered(CarbonInterface $now): array
    {
        $last = Throwback::query()->max('delivered_at');

        return [
            // Every finished recap of the year, also the ones delivered before the time was kept.
            'year' => Throwback::query()->forCurrentYear()->where('status', Status::DONE)->count(),
            'last_hour' => Throwback::query()->where('delivered_at', '>=', $now->copy()->subHour())->count(),
            'last_day' => Throwback::query()->where('delivered_at', '>=', $now->copy()->subDay())->count(),
            'last_seconds_ago' => $last === null ? null : max(0, (int) ($now->getTimestamp() - Carbon::parse($last)->getTimestamp())),
        ];
    }
}

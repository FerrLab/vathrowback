<?php

namespace App\Services;

use App\Models\Throwback;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;

/**
 * How fast the queue of recaps moves, measured from the recaps delivered last.
 *
 * The web app multiplies the pace by a member's position to say when their turn should come
 * ("expect further clearance 1542Z"), and shows the pace next to the size of the queue.
 *
 * The pace is the time between two deliveries while there is work to do. It is not the time
 * one recap takes: several workers run at once, so the queue moves faster than that. For each
 * delivered recap the busy time is counted from the later of two moments, when it was asked
 * for and when the recap before it was delivered. Hours in which nobody asked for a recap
 * then count for nothing.
 */
class QueuePaceService
{
    /** Below this many delivered recaps, one very slow or very fast one would decide the estimate. */
    private const MINIMUM_SAMPLE = 5;

    /** The landing page and every waiting member ask for the pace: it is measured at most this often. */
    private const SUMMARY_SECONDS = 30;

    /**
     * The pace as the API answers it: the seconds the queue takes to move one position, whether
     * that was measured or is the default, and how many delivered recaps it was measured from.
     *
     * @return array{seconds_per_position: float, measured: bool, sample: int}
     */
    public function summary(): array
    {
        return Cache::remember('throwback:queue-pace', self::SUMMARY_SECONDS, function () {
            $busy = $this->busySeconds();
            $measured = $busy->count() >= self::MINIMUM_SAMPLE;

            return [
                // Never under one second, so an estimate always moves forward.
                'seconds_per_position' => $measured ? max(1.0, round($busy->avg(), 1)) : (float) config('throwback.pace.default_seconds'),
                'measured' => $measured,
                'sample' => $measured ? $busy->count() : 0,
            ];
        });
    }

    /**
     * The time the queue took to deliver each of the last recaps, oldest first: as many of
     * them as `throwback.pace.sample` says.
     *
     * A recap's time runs from the delivery before it, or from its own request when that came
     * later (nothing was waiting, so the time in between was not spent on it).
     *
     * @return Collection<int, int> seconds
     */
    public function busySeconds(): Collection
    {
        $sample = (int) config('throwback.pace.sample');

        // One more than the sample: the oldest only says when the delivery before the sample was.
        // Only this year's recaps: they are what the queue the members see is counted in.
        // Last year's recaps, built for the comparison, would make the pace look twice as fast.
        $delivered = Throwback::query()
            ->forCurrentYear()
            ->whereNotNull('delivered_at')
            ->orderByDesc('delivered_at')
            ->orderByDesc('id')
            ->limit($sample + 1)
            ->get(['id', 'created_at', 'delivered_at'])
            ->reverse()
            ->values();

        $previous = $delivered->count() > $sample ? $delivered->shift()->delivered_at->getTimestamp() : null;

        return $delivered->values()->map(function (Throwback $throwback) use (&$previous) {
            $requested = $throwback->created_at->getTimestamp();
            $deliveredAt = $throwback->delivered_at->getTimestamp();

            $busy = max(0, $deliveredAt - max($requested, $previous ?? $requested));
            $previous = $deliveredAt;

            return $busy;
        });
    }
}

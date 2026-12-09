<?php

use App\Enum\Throwback\Status;
use App\Enum\VatsimImport\Status as ImportStatus;
use App\Jobs\AssembleThrowback;
use App\Jobs\ReleaseThrowback;
use App\Models\Throwback;
use App\Models\VatsimImport;
use App\Services\Vatsim\VatsimData;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Queue;

beforeEach(function () {
    Queue::fake();
    config(['throwback.year' => 2026]);
    $this->travelTo(Carbon::parse('2026-12-03 12:00:00', 'UTC'));
});

/** Record an import of VATSIM data that holds the year up to the given day. */
function importYear(int $year, string $upTo = '12-31 23:59:58'): void
{
    VatsimImport::create([
        'source' => "vatsim-data-{$year}.tar.gz", 'status' => ImportStatus::DONE,
        'data_from' => "{$year}-01-01 00:00:00", 'data_to' => "{$year}-{$upTo}",
    ]);
}

/** The years of the recaps the assembly was queued for, in the order they were queued. */
function assembledYears(): array
{
    return Queue::pushed(AssembleThrowback::class)->map(fn (AssembleThrowback $job) => $job->throwback->year)->all();
}

/** Run the delivery job as the queue would, and say whether it put itself back to wait. */
function deliver(Throwback $throwback): ReleaseThrowback
{
    $job = (new ReleaseThrowback($throwback))->withFakeQueueInteractions();

    app()->call([$job, 'handle']);

    return $job;
}

describe('asking for a recap', function () {
    it('also builds last year\'s recap for a member who has none, and queues it first', function () {
        importYear(2025);

        $this->postJson('/api/throwback/1234567')->assertCreated()->assertJsonPath('year', 2026);

        expect(Throwback::where('cid', '1234567')->orderBy('year')->pluck('status', 'year')->all())
            ->toBe([2025 => Status::CREATED, 2026 => Status::CREATED])
            ->and(assembledYears())->toBe([2025, 2026]);
    });

    it('leaves last year\'s recap alone when the member has one', function () {
        importYear(2025);
        Throwback::create(['cid' => '1234567', 'year' => 2025, 'status' => Status::DONE]);

        $this->postJson('/api/throwback/1234567')->assertCreated();

        expect(Throwback::where('cid', '1234567')->count())->toBe(2)
            ->and(assembledYears())->toBe([2026]);
    });

    it('builds no recap of last year while its data is not all imported', function () {
        importYear(2025, upTo: '07-14 00:00:00');

        $this->postJson('/api/throwback/1234567')->assertCreated();

        expect(Throwback::where('cid', '1234567')->pluck('year')->all())->toBe([2026])
            ->and(assembledYears())->toBe([2026]);
    });

    it('still gives one recap for each year when the member asks twice', function () {
        importYear(2025);

        $this->postJson('/api/throwback/1234567')->assertCreated();
        $this->postJson('/api/throwback/1234567')->assertConflict();

        expect(Throwback::where('cid', '1234567')->count())->toBe(2);
    });
});

describe('a year of VATSIM data', function () {
    it('is covered when an import holds it from its first day to its last', function () {
        importYear(2025);
        // Sent before the year was over.
        importYear(2024, upTo: '12-09 00:48:00');

        expect(app(VatsimData::class)->covers(2025))->toBeTrue()
            ->and(app(VatsimData::class)->covers(2024))->toBeFalse()
            ->and(app(VatsimData::class)->covers(2023))->toBeFalse();
    });

    it('is not covered while its import has not finished', function () {
        importYear(2025);
        VatsimImport::query()->update(['status' => ImportStatus::RUNNING]);

        expect(app(VatsimData::class)->covers(2025))->toBeFalse();
    });
});

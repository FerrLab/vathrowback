<?php

use App\Enum\StatsimFlightDownload\Status as DownloadStatus;
use App\Enum\Throwback\Status;
use App\Jobs\AssembleThrowback;
use App\Jobs\ReleaseThrowback;
use App\Models\StatsimFlightDownload;
use App\Models\Throwback;
use App\Services\PreviousYearRecapService;
use App\Services\StatsimCoverageService;
use Carbon\CarbonPeriod;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Queue;

beforeEach(function () {
    Queue::fake();
    config(['throwback.year' => 2026]);
    $this->travelTo(Carbon::parse('2026-12-03 12:00:00', 'UTC'));
});

/** Mark every day of the year as downloaded from StatSim, except the ones given. */
function downloadYear(int $year, array $except = []): void
{
    $days = collect(CarbonPeriod::create("{$year}-01-01", "{$year}-12-31"))
        ->map(fn ($day) => $day->toDateString())
        ->reject(fn (string $day) => in_array($day, $except))
        ->map(fn (string $day) => ['date' => $day, 'status' => DownloadStatus::DONE->value, 'flights' => 100, 'created_at' => now(), 'updated_at' => now()]);

    StatsimFlightDownload::insert($days->all());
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
        downloadYear(2025);

        $this->postJson('/api/throwback/1234567')->assertCreated()->assertJsonPath('year', 2026);

        expect(Throwback::where('cid', '1234567')->orderBy('year')->pluck('status', 'year')->all())
            ->toBe([2025 => Status::CREATED, 2026 => Status::CREATED])
            ->and(assembledYears())->toBe([2025, 2026]);
    });

    it('leaves last year\'s recap alone when the member has one', function () {
        downloadYear(2025);
        Throwback::create(['cid' => '1234567', 'year' => 2025, 'status' => Status::DONE]);

        $this->postJson('/api/throwback/1234567')->assertCreated();

        expect(Throwback::where('cid', '1234567')->count())->toBe(2)
            ->and(assembledYears())->toBe([2026]);
    });

    it('builds no recap of last year while its flights are not all downloaded', function () {
        downloadYear(2025, except: ['2025-07-14']);

        $this->postJson('/api/throwback/1234567')->assertCreated();

        expect(Throwback::where('cid', '1234567')->pluck('year')->all())->toBe([2026])
            ->and(assembledYears())->toBe([2026]);
    });

    it('still gives one recap for each year when the member asks twice', function () {
        downloadYear(2025);

        $this->postJson('/api/throwback/1234567')->assertCreated();
        $this->postJson('/api/throwback/1234567')->assertConflict();

        expect(Throwback::where('cid', '1234567')->count())->toBe(2);
    });
});

describe('a year of StatSim flights', function () {
    it('is complete when every day is downloaded', function () {
        downloadYear(2025);
        downloadYear(2024, except: ['2024-02-29']);

        expect(app(StatsimCoverageService::class)->isComplete(2025))->toBeTrue()
            // A leap year has 366 days: one short is not complete.
            ->and(app(StatsimCoverageService::class)->isComplete(2024))->toBeFalse()
            ->and(app(StatsimCoverageService::class)->isComplete(2023))->toBeFalse();
    });

    it('is not complete while a day is still being downloaded', function () {
        downloadYear(2025);
        StatsimFlightDownload::where('date', '2025-03-01')->update(['status' => DownloadStatus::RUNNING]);

        expect(app(StatsimCoverageService::class)->isComplete(2025))->toBeFalse();
    });
});

describe('delivering a recap', function () {
    it('waits while last year\'s recap of the member is still being built', function () {
        Throwback::create(['cid' => '1234567', 'year' => 2025, 'status' => Status::FETCHING]);
        $throwback = Throwback::create(['cid' => '1234567', 'status' => Status::BUILDING, 'building_at' => now()->subSeconds(20)]);

        deliver($throwback)->assertReleased(delay: ReleaseThrowback::RETRY_SECONDS);

        expect($throwback->refresh()->status)->toBe(Status::BUILDING)
            ->and($throwback->delivered_at)->toBeNull();
    });

    it('delivers at once when last year\'s recap is ready', function () {
        Throwback::create(['cid' => '1234567', 'year' => 2025, 'status' => Status::DONE]);
        $throwback = Throwback::create(['cid' => '1234567', 'status' => Status::BUILDING, 'building_at' => now()->subSeconds(20)]);

        deliver($throwback)->assertNotReleased();

        expect($throwback->refresh()->status)->toBe(Status::DONE);
    });

    it('delivers at once when the member has no recap of last year', function () {
        $throwback = Throwback::create(['cid' => '1234567', 'status' => Status::BUILDING, 'building_at' => now()->subSeconds(20)]);

        deliver($throwback)->assertNotReleased();

        expect($throwback->refresh()->status)->toBe(Status::DONE);
    });

    it('does not wait for another member\'s recap', function () {
        Throwback::create(['cid' => '7654321', 'year' => 2025, 'status' => Status::FETCHING]);
        $throwback = Throwback::create(['cid' => '1234567', 'status' => Status::BUILDING, 'building_at' => now()->subSeconds(20)]);

        deliver($throwback)->assertNotReleased();
    });

    it('stops waiting after three minutes and delivers without the comparison', function () {
        Throwback::create(['cid' => '1234567', 'year' => 2025, 'status' => Status::FETCHING]);
        $throwback = Throwback::create([
            'cid' => '1234567', 'status' => Status::BUILDING,
            'building_at' => now()->subSeconds(PreviousYearRecapService::MAX_WAIT_SECONDS + 1),
        ]);

        deliver($throwback)->assertNotReleased();

        expect($throwback->refresh()->status)->toBe(Status::DONE);
    });

    it('delivers last year\'s recap without waiting for anything', function () {
        // Nothing builds the year before last: last year's recap has nothing to wait for.
        Throwback::create(['cid' => '1234567', 'status' => Status::FETCHING]);
        $lastYear = Throwback::create(['cid' => '1234567', 'year' => 2025, 'status' => Status::BUILDING, 'building_at' => now()->subSeconds(20)]);

        deliver($lastYear)->assertNotReleased();

        expect($lastYear->refresh()->status)->toBe(Status::DONE);
    });
});

describe('the comparison between the two years', function () {
    it('is put into the recap at delivery when its stats were worked out before last year was ready', function () {
        Throwback::create(['cid' => '1234567', 'year' => 2025, 'status' => Status::DONE]);
        // Its stats were calculated while last year's recap was still being built.
        $throwback = Throwback::create(['cid' => '1234567', 'status' => Status::BUILDING, 'building_at' => now()->subSeconds(20), 'stats' => ['previous' => null]]);

        deliver($throwback);

        expect($throwback->refresh()->stats['previous'])->toMatchArray(['year' => 2025, 'flights' => 0]);
    });

    it('reaches a recap that went out without it, when last year\'s recap is delivered later', function () {
        $throwback = Throwback::create(['cid' => '1234567', 'status' => Status::DONE, 'stats' => ['previous' => null]]);
        $lastYear = Throwback::create(['cid' => '1234567', 'year' => 2025, 'status' => Status::BUILDING]);

        deliver($lastYear);

        expect($lastYear->refresh()->status)->toBe(Status::DONE)
            ->and($throwback->refresh()->stats['previous'])->toMatchArray(['year' => 2025]);
    });

    it('is left alone when it is already there', function () {
        Throwback::create(['cid' => '1234567', 'year' => 2025, 'status' => Status::DONE]);
        $stats = ['previous' => ['year' => 2025, 'online_seconds' => 7200, 'flights' => 2, 'airports' => 3], 'marker' => 'untouched'];
        $throwback = Throwback::create(['cid' => '1234567', 'status' => Status::BUILDING, 'building_at' => now(), 'stats' => $stats]);

        deliver($throwback);

        expect($throwback->refresh()->stats)->toBe($stats);
    });
});

describe('the queue the members see', function () {
    it('lists this year\'s recaps only', function () {
        Throwback::create(['cid' => '1234567', 'year' => 2025, 'status' => Status::QUEUED]);
        Throwback::create(['cid' => '1234567', 'status' => Status::QUEUED]);
        Throwback::create(['cid' => '7654321', 'status' => Status::QUEUED]);

        $this->getJson('/api/throwback/queue')
            ->assertOk()
            ->assertJsonCount(2)
            ->assertJsonPath('0.year', 2026)
            ->assertJsonPath('1.year', 2026);
    });
});

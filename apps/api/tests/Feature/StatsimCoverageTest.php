<?php

use App\Enum\StatsimFlightDownload\CoverageState;
use App\Enum\StatsimFlightDownload\Status;
use App\Filament\Actions\DownloadStatsimDayAction;
use App\Filament\Pages\StatsimCoverage;
use App\Jobs\DownloadStatsimFlightsForDay;
use App\Models\StatsimFlightDownload;
use App\Models\User;
use App\Services\StatsimCoverageService;
use App\Services\StatsimDownloadService;
use Illuminate\Support\Facades\Bus;
use Livewire\Livewire;

beforeEach(function () {
    // A Tuesday, so "today" and the future are fixed.
    $this->travelTo(now('UTC')->setDate(2026, 3, 10)->setTime(12, 0));
});

function queuedDays(): array
{
    return Bus::dispatched(DownloadStatsimFlightsForDay::class)
        ->map(fn (DownloadStatsimFlightsForDay $job) => $job->date)
        ->all();
}

describe('download service', function () {
    it('queues the days of a range, oldest first, and marks them pending', function () {
        Bus::fake();
        StatsimFlightDownload::create(['date' => '2026-03-02', 'status' => Status::DONE]);

        $result = app(StatsimDownloadService::class)->queue('2026-03-01', '2026-03-04');

        expect($result->days)->toBe(['2026-03-01', '2026-03-03', '2026-03-04'])
            ->and($result->skipped)->toBe(1)
            ->and($result->isEmpty())->toBeFalse()
            ->and(queuedDays())->toBe(['2026-03-01', '2026-03-03', '2026-03-04'])
            ->and(StatsimFlightDownload::where('status', Status::PENDING)->count())->toBe(3);
    });

    it('drops days in the future', function () {
        Bus::fake();

        $result = app(StatsimDownloadService::class)->queue('2026-03-09', '2026-03-20');

        expect($result->days)->toBe(['2026-03-09', '2026-03-10']);
    });

    it('queues nothing when every day is already downloaded', function () {
        Bus::fake();
        StatsimFlightDownload::create(['date' => '2026-03-01', 'status' => Status::DONE]);

        $result = app(StatsimDownloadService::class)->queue('2026-03-01', '2026-03-01');

        expect($result->isEmpty())->toBeTrue()->and($result->skipped)->toBe(1);
        Bus::assertNotDispatched(DownloadStatsimFlightsForDay::class);
    });

    it('downloads completed days again when forced', function () {
        Bus::fake();
        StatsimFlightDownload::create(['date' => '2026-03-01', 'status' => Status::DONE]);

        expect(app(StatsimDownloadService::class)->queue('2026-03-01', '2026-03-01', force: true)->days)->toBe(['2026-03-01']);
    });

    it('picks up the days an earlier download left failed or pending', function () {
        Bus::fake();
        StatsimFlightDownload::create(['date' => '2026-03-01', 'status' => Status::DONE]);
        StatsimFlightDownload::create(['date' => '2026-03-02', 'status' => Status::FAILED, 'error' => 'Timed out']);
        // Marked as pending, but its job was lost: the status alone must not keep the day out.
        StatsimFlightDownload::create(['date' => '2026-03-03', 'status' => Status::PENDING]);

        $result = app(StatsimDownloadService::class)->queue('2026-03-01', '2026-03-03');

        expect($result->days)->toBe(['2026-03-02', '2026-03-03'])
            ->and(queuedDays())->toBe(['2026-03-02', '2026-03-03'])
            ->and(StatsimFlightDownload::firstWhere('date', '2026-03-02'))
            ->status->toBe(Status::PENDING)
            ->error->toBeNull();
    });

    it('does not queue a day twice while its job is waiting, and reports it', function () {
        Bus::fake();
        $downloads = app(StatsimDownloadService::class);

        $downloads->queue('2026-03-01', '2026-03-02');
        $again = $downloads->queue('2026-03-01', '2026-03-03', force: true);

        expect($again->days)->toBe(['2026-03-03'])
            ->and($again->waiting)->toBe(2)
            ->and(queuedDays())->toBe(['2026-03-01', '2026-03-02', '2026-03-03']);
    });

    it('rejects a range that ends before it starts', function () {
        app(StatsimDownloadService::class)->queue('2026-03-05', '2026-03-01');
    })->throws(InvalidArgumentException::class);
});

describe('coverage service', function () {
    it('lays a year out as months of weeks with a state for each day', function () {
        StatsimFlightDownload::create(['date' => '2026-03-01', 'status' => Status::DONE, 'flights' => 15000]);
        StatsimFlightDownload::create(['date' => '2026-03-02', 'status' => Status::FAILED, 'error' => 'StatSim said no']);
        StatsimFlightDownload::create(['date' => '2026-03-10', 'status' => Status::PARTIAL, 'flights' => 4000]);

        $coverage = app(StatsimCoverageService::class)->forYear(2026);
        $march = $coverage['months'][2];
        $days = collect($march['weeks'])->flatten(1)->filter()->keyBy('date');

        expect($coverage['months'])->toHaveCount(12)
            ->and($march['name'])->toBe('March')
            // 1 March 2026 is a Sunday: six empty cells, then the 1st in the last column.
            ->and($march['weeks'][0])->toHaveCount(7)
            ->and(array_slice($march['weeks'][0], 0, 6))->toBe(array_fill(0, 6, null))
            ->and($march['weeks'][0][6]['day'])->toBe(1)
            ->and($days['2026-03-01'])->toMatchArray(['state' => CoverageState::DONE, 'flights' => 15000])
            ->and($days['2026-03-02'])->toMatchArray(['state' => CoverageState::FAILED, 'error' => 'StatSim said no'])
            ->and($days['2026-03-03']['state'])->toBe(CoverageState::MISSING)
            ->and($days['2026-03-10']['state'])->toBe(CoverageState::PARTIAL)
            ->and($days['2026-03-11']['state'])->toBe(CoverageState::FUTURE);
    });

    it('summarises the year up to today', function () {
        StatsimFlightDownload::create(['date' => '2026-01-01', 'status' => Status::DONE, 'flights' => 100]);
        StatsimFlightDownload::create(['date' => '2026-01-02', 'status' => Status::DONE, 'flights' => 50]);
        StatsimFlightDownload::create(['date' => '2026-01-03', 'status' => Status::PENDING]);
        StatsimFlightDownload::create(['date' => '2026-01-04', 'status' => Status::FAILED]);

        expect(app(StatsimCoverageService::class)->forYear(2026)['summary'])->toBe([
            // 31 + 28 + 10 days have started.
            'expected' => 69,
            'done' => 2,
            'partial' => 0,
            'in_progress' => 1,
            'failed' => 1,
            'missing' => 65,
            'flights' => 150,
            'percent' => 2,
        ]);
    });

    it('offers last year and the years with downloads', function () {
        expect(app(StatsimCoverageService::class)->years())->toBe(['min' => 2025, 'max' => 2026]);

        StatsimFlightDownload::create(['date' => '2023-06-01', 'status' => Status::DONE]);

        expect(app(StatsimCoverageService::class)->years())->toBe(['min' => 2023, 'max' => 2026]);
    });
});

describe('coverage page', function () {
    beforeEach(fn () => $this->actingAs(User::factory()->create(['email' => 'admin@ferrlab.com'])));

    it('shows the calendar of the current year', function () {
        StatsimFlightDownload::create(['date' => '2026-03-01', 'status' => Status::DONE, 'flights' => 15000]);

        $this->get('/admin/statsim-coverage')
            ->assertOk()
            ->assertSee('StatSim coverage')
            ->assertSee('March')
            ->assertSee('Sun 1 Mar 2026 · Downloaded · 15,000 flights')
            ->assertSee('Download flights');
    });

    it('moves between years, within the years that exist', function () {
        Livewire::test(StatsimCoverage::class)
            ->assertSet('year', 2026)
            ->call('showYear', 2025)
            ->assertSet('year', 2025)
            ->call('showYear', 2019)
            ->assertSet('year', 2025)
            ->call('showYear', 2030)
            ->assertSet('year', 2026);
    });

    it('queues a range from the download button', function () {
        Bus::fake();

        Livewire::test(StatsimCoverage::class)
            ->callAction('downloadStatsimFlights', data: ['from' => '2026-03-01', 'to' => '2026-03-03', 'force' => false])
            ->assertHasNoActionErrors()
            ->assertNotified('Queued 3 days');

        expect(queuedDays())->toBe(['2026-03-01', '2026-03-02', '2026-03-03']);
    });

    it('says so when the days are already on the queue', function () {
        Bus::fake();
        app(StatsimDownloadService::class)->queue('2026-03-01', '2026-03-03');

        Livewire::test(StatsimCoverage::class)
            ->callAction('downloadStatsimFlights', data: ['from' => '2026-03-01', 'to' => '2026-03-03', 'force' => false])
            ->assertNotified('Already on the queue');

        expect(queuedDays())->toHaveCount(3);
    });

    it('fills the download form with the default range', function () {
        Livewire::test(StatsimCoverage::class)
            ->mountAction('downloadStatsimFlights')
            ->assertActionDataSet(['from' => '2025-01-01', 'to' => '2026-03-10', 'force' => false]);
    });

    it('says so when everything is already downloaded', function () {
        Bus::fake();
        StatsimFlightDownload::create(['date' => '2026-03-01', 'status' => Status::DONE]);

        Livewire::test(StatsimCoverage::class)
            ->callAction('downloadStatsimFlights', data: ['from' => '2026-03-01', 'to' => '2026-03-01', 'force' => false])
            ->assertNotified('Already downloaded');

        Bus::assertNotDispatched(DownloadStatsimFlightsForDay::class);
    });

    it('downloads one day again from a click on the calendar', function () {
        Bus::fake();
        StatsimFlightDownload::create(['date' => '2026-03-01', 'status' => Status::DONE]);

        Livewire::test(StatsimCoverage::class)
            ->callAction(DownloadStatsimDayAction::NAME, arguments: ['date' => '2026-03-01'])
            ->assertNotified('Queued 2026-03-01');

        expect(queuedDays())->toBe(['2026-03-01']);
    });

    it('ignores a day that is not a date', function () {
        Bus::fake();

        Livewire::test(StatsimCoverage::class)
            ->callAction(DownloadStatsimDayAction::NAME, arguments: ['date' => 'yesterday; drop table']);

        Bus::assertNotDispatched(DownloadStatsimFlightsForDay::class);
    });

    it('is closed to people outside the staff', function () {
        $this->actingAs(User::factory()->create(['email' => 'someone@example.com']));

        $this->get('/admin/statsim-coverage')->assertForbidden();
    });
});

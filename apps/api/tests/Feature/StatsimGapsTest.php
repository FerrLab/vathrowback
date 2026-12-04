<?php

use App\Enum\StatsimFlightDownload\Status;
use App\Models\StatsimFlight;
use App\Models\StatsimFlightDownload;
use App\Services\StatsimGapService;
use App\Support\StatsimGap;
use Carbon\CarbonImmutable;

/*
 * StatSim's own records have holes. An hour is empty when no stored flight departed or arrived
 * in it: on VATSIM hundreds do in any hour, and none in an hour StatSim has no flights for.
 */

beforeEach(function () {
    $this->travelTo(now('UTC')->setDate(2026, 12, 1)->setTime(12, 0));
});

function storedFlight(string $loggedOn, ?string $departed = null, ?string $arrived = null): StatsimFlight
{
    return StatsimFlight::create([
        'id' => StatsimFlight::count() + 1, 'vatsimid' => '1234567',
        'loggedOn' => $loggedOn, 'departed' => $departed, 'arrived' => $arrived,
    ]);
}

/**
 * A downloaded day with a departure in every hour, except the given ones.
 *
 * @param  array<int, int>  $emptyHours
 * @param  array<int, int>|null  $kept  what an earlier check stored for the day (null: never checked)
 */
function downloadedDay(string $date, array $emptyHours = [], ?array $kept = null): StatsimFlightDownload
{
    foreach (array_diff(range(0, 23), $emptyHours) as $hour) {
        $moment = sprintf('%s %02d:30:00', $date, $hour);
        storedFlight($moment, departed: $moment);
    }

    return StatsimFlightDownload::create(['date' => $date, 'status' => Status::DONE, 'empty_hours' => $kept]);
}

/** @return array<int, string> "2026-05-01 00:00 > 2026-05-01 07:00 (7)" */
function describeGaps(iterable $gaps): array
{
    return collect($gaps)
        ->map(fn (StatsimGap $gap) => $gap->from->format('Y-m-d H:i').' > '.$gap->to->format('Y-m-d H:i').' ('.$gap->hours().')')
        ->all();
}

describe('the empty hours of a day', function () {
    it('are the hours in which no stored flight departed or arrived', function () {
        storedFlight('2026-05-01 02:00:00', departed: '2026-05-01 03:59:59', arrived: '2026-05-01 05:00:00');
        // Log-on times say nothing: StatSim also has them inside its holes.
        storedFlight('2026-05-01 04:10:00');
        // The days before and after do not count.
        storedFlight('2026-04-30 23:00:00', departed: '2026-04-30 23:59:59', arrived: '2026-05-02 00:00:00');

        expect(app(StatsimGapService::class)->emptyHours(CarbonImmutable::parse('2026-05-01', 'UTC')))
            ->toBe(array_values(array_diff(range(0, 23), [3, 5])));
    });

    it('are none when every hour has a departure or an arrival', function () {
        downloadedDay('2026-05-01');

        expect(app(StatsimGapService::class)->emptyHours(CarbonImmutable::parse('2026-05-01', 'UTC')))->toBe([]);
    });
});

describe('checking the downloaded days', function () {
    it('checks the days that were never checked, and only downloaded days', function () {
        downloadedDay('2026-05-01', emptyHours: [0, 1]);
        // Checked before: what was stored stays, right or wrong.
        downloadedDay('2026-05-02', kept: [9]);
        // Not downloaded: none of their flights are here, so every hour would look empty.
        StatsimFlightDownload::create(['date' => '2026-05-03', 'status' => Status::FAILED, 'error' => 'Timed out']);
        StatsimFlightDownload::create(['date' => '2026-05-04', 'status' => Status::PENDING]);
        // The day had not ended when it was downloaded: it is downloaded again, and checked then.
        StatsimFlightDownload::create(['date' => '2026-05-05', 'status' => Status::PARTIAL]);

        expect(app(StatsimGapService::class)->measure())->toBe(1)
            ->and(StatsimFlightDownload::orderBy('date')->get()->map->empty_hours->all())->toBe([[0, 1], [9], null, null, null]);
    });

    it('checks every downloaded day again when asked', function () {
        downloadedDay('2026-05-01', emptyHours: [0, 1]);
        downloadedDay('2026-05-02', kept: [9]);

        expect(app(StatsimGapService::class)->measure(again: true))->toBe(2)
            ->and(StatsimFlightDownload::orderBy('date')->get()->map->empty_hours->all())->toBe([[0, 1], []]);
    });

    it('counts the downloaded days never checked', function () {
        downloadedDay('2025-05-01');
        downloadedDay('2026-05-01');
        downloadedDay('2026-05-02', kept: []);
        StatsimFlightDownload::create(['date' => '2026-05-03', 'status' => Status::FAILED]);

        expect(app(StatsimGapService::class)->uncheckedDays())->toBe(2)
            ->and(app(StatsimGapService::class)->uncheckedDays(2026))->toBe(1);
    });
});

describe('the list of gaps', function () {
    it('joins the hours that follow each other, also over midnight', function () {
        // What StatSim has for the first days of May 2026, and for 31 October.
        StatsimFlightDownload::create(['date' => '2026-05-01', 'status' => Status::DONE, 'empty_hours' => [...range(0, 6), ...range(16, 23)]]);
        StatsimFlightDownload::create(['date' => '2026-05-02', 'status' => Status::DONE, 'empty_hours' => range(0, 23)]);
        StatsimFlightDownload::create(['date' => '2026-05-03', 'status' => Status::DONE, 'empty_hours' => range(0, 17)]);
        StatsimFlightDownload::create(['date' => '2026-05-04', 'status' => Status::DONE, 'empty_hours' => []]);
        StatsimFlightDownload::create(['date' => '2026-10-31', 'status' => Status::DONE, 'empty_hours' => range(1, 13)]);

        expect(describeGaps(app(StatsimGapService::class)->gaps()))->toBe([
            '2026-05-01 00:00 > 2026-05-01 07:00 (7)',
            '2026-05-01 16:00 > 2026-05-03 18:00 (50)',
            '2026-10-31 01:00 > 2026-10-31 14:00 (13)',
        ]);
    });

    it('leaves out the days that are not downloaded in full or were never checked', function () {
        // A day that failed when it was downloaded again: its hours are from the earlier download.
        StatsimFlightDownload::create(['date' => '2026-05-01', 'status' => Status::FAILED, 'empty_hours' => [1, 2]]);
        StatsimFlightDownload::create(['date' => '2026-05-02', 'status' => Status::DONE]);
        // Today, downloaded so far: StatSim may not have its last hour yet.
        StatsimFlightDownload::create(['date' => '2026-12-01', 'status' => Status::PARTIAL, 'empty_hours' => [11]]);

        expect(app(StatsimGapService::class)->gaps())->toBeEmpty();
    });

    it('can be limited to a year', function () {
        StatsimFlightDownload::create(['date' => '2025-12-31', 'status' => Status::DONE, 'empty_hours' => [23]]);
        StatsimFlightDownload::create(['date' => '2026-01-01', 'status' => Status::DONE, 'empty_hours' => [0]]);

        expect(describeGaps(app(StatsimGapService::class)->gaps()))->toBe(['2025-12-31 23:00 > 2026-01-01 01:00 (2)'])
            ->and(describeGaps(app(StatsimGapService::class)->gaps(2026)))->toBe(['2026-01-01 00:00 > 2026-01-01 01:00 (1)']);
    });

    it('writes the gaps of one day as hours of that day', function () {
        $gaps = StatsimGap::onDay(CarbonImmutable::parse('2026-05-01', 'UTC'), [23, 0, 1, 16, 17, 22]);

        expect(collect($gaps)->map->hoursOfDay()->all())->toBe(['00:00–02:00', '16:00–18:00', '22:00–24:00']);
    });
});

describe('statsim:gaps', function () {
    it('checks the days never checked, then lists the gaps', function () {
        downloadedDay('2026-05-01', emptyHours: [0, 1, 2, 23]);
        downloadedDay('2026-05-02', emptyHours: [0]);

        $this->artisan('statsim:gaps')
            ->expectsOutputToContain('Checked the hours of 2 downloaded day(s).')
            ->expectsTable(['From (UTC)', 'To (UTC)', 'Hours'], [
                ['2026-05-01 00:00', '2026-05-01 03:00', 3],
                ['2026-05-01 23:00', '2026-05-02 01:00', 2],
            ])
            ->expectsOutputToContain('2 gap(s), 5 hour(s) in all.')
            ->assertSuccessful();

        expect(StatsimFlightDownload::orderBy('date')->get()->map->empty_hours->all())->toBe([[0, 1, 2, 23], [0]]);
    });

    it('lists one year when asked', function () {
        StatsimFlightDownload::create(['date' => '2025-06-01', 'status' => Status::DONE, 'empty_hours' => [4]]);
        StatsimFlightDownload::create(['date' => '2026-06-01', 'status' => Status::DONE, 'empty_hours' => [5]]);

        $this->artisan('statsim:gaps', ['--year' => 2026])
            ->expectsTable(['From (UTC)', 'To (UTC)', 'Hours'], [['2026-06-01 05:00', '2026-06-01 06:00', 1]])
            ->assertSuccessful();
    });

    it('checks every day again when asked', function () {
        downloadedDay('2026-05-01', kept: [9]);

        $this->artisan('statsim:gaps', ['--again' => true])
            ->expectsOutputToContain('Checked the hours of 1 downloaded day(s).')
            ->expectsOutputToContain('StatSim has flights for every hour of the downloaded days.')
            ->assertSuccessful();
    });

    it('says so when there is no gap', function () {
        downloadedDay('2026-05-01', kept: []);

        $this->artisan('statsim:gaps')
            ->doesntExpectOutputToContain('Checked')
            ->expectsOutputToContain('StatSim has flights for every hour of the downloaded days.')
            ->assertSuccessful();
    });
});

/*
 * The landing page of the web app warns members about the gaps of the recap year, with the
 * exact dates. It reads them here.
 */
describe('GET /api/statsim/gaps', function () {
    beforeEach(fn () => config(['throwback.year' => 2026]));

    it('lists the gaps of the recap year, with the hours they add up to', function () {
        StatsimFlightDownload::create(['date' => '2025-06-01', 'status' => Status::DONE, 'empty_hours' => [4]]);
        StatsimFlightDownload::create(['date' => '2026-05-01', 'status' => Status::DONE, 'empty_hours' => [...range(0, 6), ...range(16, 23)]]);
        StatsimFlightDownload::create(['date' => '2026-05-02', 'status' => Status::DONE, 'empty_hours' => range(0, 23)]);
        StatsimFlightDownload::create(['date' => '2026-05-03', 'status' => Status::DONE, 'empty_hours' => range(0, 19)]);

        $this->getJson('/api/statsim/gaps')
            ->assertOk()
            ->assertExactJson([
                'year' => 2026,
                'hours' => 59,
                'gaps' => [
                    ['from' => '2026-05-01T00:00:00Z', 'to' => '2026-05-01T07:00:00Z', 'hours' => 7],
                    ['from' => '2026-05-01T16:00:00Z', 'to' => '2026-05-03T20:00:00Z', 'hours' => 52],
                ],
            ]);
    });

    it('answers with an empty list when StatSim has every hour', function () {
        StatsimFlightDownload::create(['date' => '2026-05-01', 'status' => Status::DONE, 'empty_hours' => []]);

        $this->getJson('/api/statsim/gaps')
            ->assertOk()
            ->assertExactJson(['year' => 2026, 'hours' => 0, 'gaps' => []]);
    });

    it('keeps its answer for ten minutes, because every visit to the landing page asks', function () {
        $this->getJson('/api/statsim/gaps')->assertJsonPath('hours', 0);

        StatsimFlightDownload::create(['date' => '2026-05-01', 'status' => Status::DONE, 'empty_hours' => [3]]);

        $this->travel(9)->minutes();
        $this->getJson('/api/statsim/gaps')->assertJsonPath('hours', 0);

        $this->travel(2)->minutes();
        $this->getJson('/api/statsim/gaps')->assertJsonPath('hours', 1);
    });
});

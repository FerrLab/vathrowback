<?php

use App\Jobs\DownloadStatsimFlightsForDay;
use App\Support\Queues;

/*
 * The app puts jobs on three queues. Whatever works the queues has to know all three: a queue
 * nobody listens to fills up without a word.
 */

test('StatSim downloads have a queue of their own', function () {
    expect(DownloadStatsimFlightsForDay::QUEUE)->toBe(Queues::STATSIM_DOWNLOADS)
        ->and(Queues::STATSIM_DOWNLOADS)->not->toBe(Queues::STATSIM)
        ->and((new DownloadStatsimFlightsForDay('2026-01-01'))->queue)->toBe(Queues::STATSIM_DOWNLOADS);
});

test('Horizon has one supervisor for each queue', function () {
    $worked = collect(config('horizon.defaults'))->flatMap(fn (array $supervisor) => $supervisor['queue'])->all();

    expect($worked)->toEqualCanonicalizing(Queues::ALL);
});

test('Horizon downloads five days at a time, in every environment', function () {
    $name = collect(config('horizon.defaults'))->search(fn (array $supervisor) => $supervisor['queue'] === [Queues::STATSIM_DOWNLOADS]);

    expect($name)->not->toBeFalse()
        ->and(config("horizon.defaults.$name.maxProcesses"))->toBe(5)
        // The job may run for 450 seconds: the worker must not be stopped before that.
        ->and(config("horizon.defaults.$name.timeout"))->toBeGreaterThan((new DownloadStatsimFlightsForDay('2026-01-01'))->timeout);

    foreach (['production', 'local'] as $environment) {
        expect(config("horizon.environments.$environment.$name.maxProcesses"))->toBe(5);
    }
});

test('in production the queue members wait on gets the most processes', function () {
    $name = collect(config('horizon.defaults'))->search(fn (array $supervisor) => $supervisor['queue'] === [Queues::STATSIM]);
    $production = config('horizon.environments.production');

    expect($name)->not->toBeFalse()
        // 40 unless HORIZON_STATSIM_PROCESSES says otherwise.
        ->and($production[$name]['maxProcesses'])->toBe(max(1, (int) env('HORIZON_STATSIM_PROCESSES', 40)))
        ->and($production[$name]['maxProcesses'])->toBeGreaterThan(collect($production)->except($name)->max('maxProcesses'))
        // Horizon cannot keep more processes ready than it may run.
        ->and($production[$name]['minProcesses'])->toBeLessThanOrEqual($production[$name]['maxProcesses']);
});

test('the local worker listens to every queue', function () {
    $queues = '--queue='.implode(',', Queues::ALL);

    expect(json_decode(file_get_contents(base_path('package.json')), true)['scripts']['queue'])->toContain($queues)
        ->and(implode(' ', json_decode(file_get_contents(base_path('composer.json')), true)['scripts']['dev']))->toContain($queues);
});

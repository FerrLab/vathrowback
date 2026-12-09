<?php

use App\Jobs\ImportVatsimData;
use App\Models\VatsimImport;
use App\Support\Queues;

/*
 * The app puts jobs on three queues. Whatever works the queues has to know all three: a queue
 * nobody listens to fills up without a word.
 */

test('imports have a queue of their own', function () {
    expect(Queues::IMPORTS)->not->toBe(Queues::FETCH)
        ->and((new ImportVatsimData(new VatsimImport))->queue)->toBe(Queues::IMPORTS);
});

test('Horizon has one supervisor for each queue', function () {
    $worked = collect(config('horizon.defaults'))->flatMap(fn (array $supervisor) => $supervisor['queue'])->all();

    expect($worked)->toEqualCanonicalizing(Queues::ALL);
});

test('Horizon runs one import at a time, in every environment', function () {
    $name = collect(config('horizon.defaults'))->search(fn (array $supervisor) => $supervisor['queue'] === [Queues::IMPORTS]);

    expect($name)->not->toBeFalse()
        ->and(config("horizon.defaults.$name.maxProcesses"))->toBe(1)
        // The worker must not be stopped before the job's own timeout.
        ->and(config("horizon.defaults.$name.timeout"))->toBeGreaterThan((new ImportVatsimData(new VatsimImport))->timeout);

    foreach (['production', 'local'] as $environment) {
        expect(config("horizon.environments.$environment.$name.maxProcesses"))->toBe(1);
    }
});

test('in production the queue members wait on gets the most processes', function () {
    $name = collect(config('horizon.defaults'))->search(fn (array $supervisor) => $supervisor['queue'] === [Queues::FETCH]);
    $production = config('horizon.environments.production');

    expect($name)->not->toBeFalse()
        // 40 unless HORIZON_FETCH_PROCESSES says otherwise.
        ->and($production[$name]['maxProcesses'])->toBe(max(1, (int) env('HORIZON_FETCH_PROCESSES', 40)))
        ->and($production[$name]['maxProcesses'])->toBeGreaterThan(collect($production)->except($name)->max('maxProcesses'))
        // Horizon cannot keep more processes ready than it may run.
        ->and($production[$name]['minProcesses'])->toBeLessThanOrEqual($production[$name]['maxProcesses']);
});

test('the local worker listens to every queue', function () {
    $queues = '--queue='.implode(',', Queues::ALL);

    expect(json_decode(file_get_contents(base_path('package.json')), true)['scripts']['queue'])->toContain($queues)
        ->and(implode(' ', json_decode(file_get_contents(base_path('composer.json')), true)['scripts']['dev']))->toContain($queues);
});

test('an import is not handed to a second worker while it runs', function () {
    $name = collect(config('horizon.defaults'))->search(fn (array $supervisor) => $supervisor['queue'] === [Queues::IMPORTS]);
    $connection = config("horizon.defaults.$name.connection");

    // Redis releases a job that is still running after `retry_after` seconds: with one try, that fails the import.
    expect(config("queue.connections.$connection.retry_after"))->toBeGreaterThan(config("horizon.defaults.$name.timeout"));

    config(['queue.default' => 'redis']);

    expect((new ImportVatsimData(new VatsimImport))->connection)->toBe($connection);
});

<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('horizon:snapshot')->everyFiveMinutes();

// Keep statsim_flights current: picks up yesterday (now complete) and today so far.
Schedule::command('statsim:download-flights')->dailyAt('00:30')->onOneServer();

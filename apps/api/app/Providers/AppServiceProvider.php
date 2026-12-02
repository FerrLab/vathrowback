<?php

namespace App\Providers;

use App\Services\AirportDirectory;
use Illuminate\Foundation\Console\ServeCommand;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // One directory per request or queue job, so the classes that look airports up
        // share what has already been read. It starts empty again for the next job.
        $this->app->scoped(AirportDirectory::class);

        // `artisan serve` strips every environment variable that isn't on this list
        // from the PHP server it starts. Without TEMP/TMP, PHP on Windows can't create
        // the temporary file for an upload, so uploads (such as the airports CSV) fail.
        ServeCommand::$passthroughVariables = array_values(array_unique([
            ...ServeCommand::$passthroughVariables,
            'TEMP',
            'TMP',
        ]));
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}

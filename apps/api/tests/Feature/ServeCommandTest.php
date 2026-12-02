<?php

use Illuminate\Foundation\Console\ServeCommand;

// `php artisan serve` only passes a fixed list of environment variables to the PHP
// server it starts. On Windows, PHP finds its temporary directory through TEMP/TMP;
// without them it falls back to C:\Windows, can't write there, and every file upload
// fails with "unable to create a temporary file".
it('passes the temporary directory variables to the artisan serve process', function () {
    expect(ServeCommand::$passthroughVariables)->toContain('TEMP', 'TMP');
});

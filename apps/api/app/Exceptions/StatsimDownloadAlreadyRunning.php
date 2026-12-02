<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * A StatSim flight download batch is still on the queue, so another one was not started.
 */
class StatsimDownloadAlreadyRunning extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('A StatSim flight download is still running.');
    }
}

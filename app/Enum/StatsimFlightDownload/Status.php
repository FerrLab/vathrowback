<?php

namespace App\Enum\StatsimFlightDownload;

enum Status: string
{
    case PENDING = 'pending';
    case RUNNING = 'running';
    /** The day has not ended yet; it is downloaded again on the next run. */
    case PARTIAL = 'partial';
    case DONE = 'done';
    case FAILED = 'failed';
}

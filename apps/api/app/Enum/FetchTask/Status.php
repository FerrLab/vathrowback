<?php

namespace App\Enum\FetchTask;

enum Status: string
{
    case CREATED = 'created';
    case QUEUED = 'queued';
    case STARTED = 'started';
    case DONE = 'done';
}

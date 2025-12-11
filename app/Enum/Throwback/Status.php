<?php

namespace App\Enum\Throwback;

enum Status: string
{
    case CREATED = 'created';
    case QUEUED = 'queued';
    case FETCHING = 'fetching';
    case BUILDING = 'building';
    case DONE = 'done';
}

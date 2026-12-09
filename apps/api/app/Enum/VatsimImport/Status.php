<?php

namespace App\Enum\VatsimImport;

enum Status: string
{
    case PENDING = 'pending';
    case RUNNING = 'running';
    case DONE = 'done';
    case FAILED = 'failed';

    public function label(): string
    {
        return match ($this) {
            self::PENDING => 'Queued',
            self::RUNNING => 'Importing',
            self::DONE => 'Imported',
            self::FAILED => 'Failed',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::PENDING => 'gray',
            self::RUNNING => 'info',
            self::DONE => 'success',
            self::FAILED => 'danger',
        };
    }
}

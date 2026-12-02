<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AtcSession extends Model
{
    public $fillable = [
      'fetch_task_id',
      'throwback_id',
      'statsim_id',
      'callsign',
      'logged_on',
      'logged_off',
        'duration'
    ];

    public $casts = [
        'logged_on'=> 'timestamp',
        'logged_off'=> 'timestamp'
    ];

    public function fetchTask(): BelongsTo
    {
        return $this->belongsTo(FetchTask::class);
    }

    public function throwback(): BelongsTo
    {
        return $this->belongsTo(Throwback::class);
    }
}

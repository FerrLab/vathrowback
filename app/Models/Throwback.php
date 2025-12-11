<?php

namespace App\Models;

use App\Enum\Throwback\Status;
use Illuminate\Console\View\Components\Task;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Throwback extends Model
{
    public $fillable = [
        'cid',
        'status'
        ];

    public $casts = [
        'status'=> Status::class
    ];

    public function flights(): HasMany
    {
        return $this->hasMany(Flight::class);
    }

    public function fetchTasks(): HasMany
    {
        return $this->hasMany(FetchTask::class);
    }

}

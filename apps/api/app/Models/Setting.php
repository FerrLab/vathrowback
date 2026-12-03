<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * One setting changed from the admin panel: a key and its value (anything JSON can hold).
 *
 * Read and write settings through the service that owns them (SiteStatusService), not from here.
 */
class Setting extends Model
{
    protected $primaryKey = 'key';

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = ['key', 'value'];

    protected function casts(): array
    {
        return ['value' => 'json'];
    }
}

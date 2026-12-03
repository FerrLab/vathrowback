<?php

namespace App\Services;

use App\Models\Setting;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\Cache;

/**
 * The switch that opens and closes the public web app.
 *
 * While the site is closed, the web app shows its "under construction" screen instead of the
 * landing page. The switch only concerns the web app: the API keeps answering.
 *
 * The admin page "Public site" moves the switch, and GET /api/site tells the web app where it is.
 */
class SiteStatusService
{
    private const SETTING = 'frontend_enabled';

    private const CACHE_KEY = 'site:frontend-enabled';

    /** The web app asks on every visit, so the answer is kept for a minute between changes. */
    private const CACHE_SECONDS = 60;

    /**
     * Open unless someone closed it: a new installation starts open.
     */
    public function isOpen(): bool
    {
        return Cache::remember(
            self::CACHE_KEY,
            self::CACHE_SECONDS,
            fn () => Setting::find(self::SETTING)?->value !== false,
        );
    }

    public function open(): void
    {
        $this->set(true);
    }

    public function close(): void
    {
        $this->set(false);
    }

    public function set(bool $open): void
    {
        Setting::updateOrCreate(['key' => self::SETTING], ['value' => $open]);

        Cache::forget(self::CACHE_KEY);
    }

    /**
     * When the switch was last moved, or null if it never was.
     */
    public function changedAt(): ?CarbonInterface
    {
        return Setting::find(self::SETTING)?->updated_at;
    }
}

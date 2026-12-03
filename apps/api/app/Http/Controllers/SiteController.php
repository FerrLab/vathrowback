<?php

namespace App\Http\Controllers;

use App\Services\SiteStatusService;
use Illuminate\Http\JsonResponse;

class SiteController extends Controller
{
    /**
     * Whether the public web app is open.
     *
     * The web app asks this before it shows anything. When `frontend_enabled` is false it shows
     * its "under construction" screen. The staff move the switch in the admin panel.
     */
    public function show(SiteStatusService $site): JsonResponse
    {
        return response()->json(['frontend_enabled' => $site->isOpen()]);
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Throwback;
use App\Services\StatsimGapService;
use Illuminate\Http\JsonResponse;

class StatsimGapController extends Controller
{
    /**
     * The hours of the recap year for which StatSim has no flights.
     *
     * A flight flown in one of these gaps is in no recap. The web app warns about them on its
     * landing page and lists the dates. `from` and `to` are in UTC; `to` is where the gap ends,
     * the start of the first hour with flights again.
     */
    public function index(StatsimGapService $gaps): JsonResponse
    {
        return response()->json($gaps->summary(Throwback::currentYear()));
    }
}

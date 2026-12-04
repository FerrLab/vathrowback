<?php

namespace App\Http\Controllers;

use App\Models\Throwback;
use App\Services\RecapTotalsService;
use Illuminate\Http\JsonResponse;

class RecapTotalsController extends Controller
{
    /**
     * What the recaps of the current year add up to: recaps delivered, and the flights and
     * hours online they cover. The web app shows it on its landing page.
     */
    public function index(RecapTotalsService $totals): JsonResponse
    {
        return response()->json($totals->summary(Throwback::currentYear()));
    }
}

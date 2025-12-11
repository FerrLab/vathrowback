<?php

namespace App\Http\Controllers;

use App\Jobs\AssembleThrowback;
use App\Models\Throwback;
use App\Services\StatsimService;
use App\Services\ThrowbackService;
use Illuminate\Http\Request;

class ThrowbackController extends Controller
{
    public function create(string $cid, Request $request)
    {
        try {
            $throwbackService = new ThrowbackService();
            $throwback = $throwbackService->createThrowback($cid);
            AssembleThrowback::dispatch($throwback);
            return response()->json(['message' => 'Throwback created']);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }
}

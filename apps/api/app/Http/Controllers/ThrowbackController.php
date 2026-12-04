<?php

namespace App\Http\Controllers;

use App\Enum\Throwback\Status;
use App\Models\Throwback;
use App\Services\QueuePaceService;
use App\Services\ThrowbackService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ThrowbackController extends Controller
{
    public function get(string $cid)
    {
        if (! is_numeric($cid)) {
            return response()->json([
                'message' => 'CID must be numeric.',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $throwback = Throwback::with([
            'atcSessionRankings',
            'atcSessionData',
            'flightAircraftRanking',
            'flightDepartureAirportRanking',
            'flightDestinationAirportRanking',
            'flightPairRanking',
        ])->forCurrentYear()->where('cid', $cid)->first();

        if (! $throwback) {
            return response()->json([
                'message' => 'Throwback not found.',
            ], 404);
        }

        return new JsonResponse([
            ...$throwback->append(['batch_cancelled', 'batch_progress'])->toArray(),
            'percentile' => $this->percentile($throwback),
        ]);
    }

    /**
     * Where the member ranks by time online among this year's finished throwbacks.
     *
     * @return array{top_percent: int, of: int}|null
     */
    private function percentile(Throwback $throwback): ?array
    {
        if ($throwback->online_seconds === null) {
            return null;
        }

        $ranked = Throwback::where('year', $throwback->year)->whereNotNull('online_seconds');
        $total = (clone $ranked)->count();
        $ahead = (clone $ranked)->where('online_seconds', '>', $throwback->online_seconds)->count();

        return [
            'top_percent' => max(1, (int) ceil(($ahead + 1) / max(1, $total) * 100)),
            'of' => $total,
        ];
    }

    /**
     * The recaps of the current year that wait in the queue, first in line first.
     *
     * Last year's recaps, built for members who had none, are left out: the web app counts the
     * members who wait, and looks for a member's place in line by their CID.
     */
    public function getQueue()
    {
        $queue = Throwback::forCurrentYear()->where('status', Status::QUEUED)->orderBy('created_at', 'asc')->get();

        return new JsonResponse($queue);
    }

    /**
     * How fast the queue moves, measured from the recaps delivered last. The web app turns it
     * into the estimates it shows to waiting members.
     */
    public function getQueuePace(QueuePaceService $pace): JsonResponse
    {
        return new JsonResponse($pace->summary());
    }

    public function create(string $cid, Request $request): JsonResponse
    {
        try {
            if (! is_numeric($cid)) {
                return response()->json([
                    'message' => 'CID must be numeric.',
                ], Response::HTTP_UNPROCESSABLE_ENTITY);
            }

            if (Throwback::forCurrentYear()->where('cid', $cid)->exists()) {
                return response()->json([
                    'message' => 'Throwback already exists.',
                ], Response::HTTP_CONFLICT);
            }

            $throwbackService = new ThrowbackService;
            $throwback = $throwbackService->createThrowback($cid);

            return response()->json($throwback, Response::HTTP_CREATED);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 400);
        }
    }
}

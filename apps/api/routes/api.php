<?php

use App\Http\Controllers\RecapTotalsController;
use App\Http\Controllers\SiteController;
use App\Http\Controllers\StatsimGapController;
use App\Http\Controllers\ThrowbackController;
use Illuminate\Support\Facades\Route;

Route::get('/site', [SiteController::class, 'show'])->name('site.show');
Route::get('/totals', [RecapTotalsController::class, 'index'])->name('totals');
Route::get('/statsim/gaps', [StatsimGapController::class, 'index'])->name('statsim.gaps');

Route::get('/throwback/queue', [ThrowbackController::class, 'getQueue'])->name('throwback.queue');
Route::get('/throwback/queue/pace', [ThrowbackController::class, 'getQueuePace'])->name('throwback.queue.pace');
Route::get('/throwback/{cid}', [ThrowbackController::class, 'get'])->name('throwback.get');
Route::post('/throwback/{cid}', [ThrowbackController::class, 'create'])->name('throwback.create');

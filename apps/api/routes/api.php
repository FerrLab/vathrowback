<?php

use App\Http\Controllers\SiteController;
use App\Http\Controllers\ThrowbackController;
use Illuminate\Support\Facades\Route;

Route::get('/site', [SiteController::class, 'show'])->name('site.show');

Route::get('/throwback/queue', [ThrowbackController::class, 'getQueue'])->name('throwback.queue');
Route::get('/throwback/{cid}', [ThrowbackController::class, 'get'])->name('throwback.get');
Route::post('/throwback/{cid}', [ThrowbackController::class, 'create'])->name('throwback.create');

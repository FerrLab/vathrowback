<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/throwback/{cid}', [\App\Http\Controllers\ThrowbackController::class, 'get'])->name('throwback.get');
Route::post('/throwback/{cid}', [\App\Http\Controllers\ThrowbackController::class, 'create'])->name('throwback.create');

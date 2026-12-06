<?php

use App\Http\Controllers\Api\AuthController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/phone/send-code', [AuthController::class, 'sendPhoneCode']);
Route::post('/phone/verify', [AuthController::class, 'verifyPhoneCode']);
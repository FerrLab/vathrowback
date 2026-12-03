<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'statsim' => [
        'url' => env('STATSIM_API_URL', 'https://api.statsim.net/api'),
        'key' => env('STATSIM_API_KEY'),
        // Size of each /Flights/Dates request when downloading whole days.
        'flight_window_hours' => (int) env('STATSIM_FLIGHT_WINDOW_HOURS', 6),
    ],

    'ourairports' => [
        // The public-domain airports file that "Import airports" downloads.
        'airports_url' => env('OURAIRPORTS_AIRPORTS_URL', 'https://davidmegginson.github.io/ourairports-data/airports.csv'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

];

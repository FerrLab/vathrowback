<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Throwback Year
    |--------------------------------------------------------------------------
    |
    | The calendar year that new throwbacks cover. Each CID gets one
    | throwback per year; flights and ATC sessions are fetched from
    | January 1st to December 31st of this year. Defaults to the current
    | year, set THROWBACK_YEAR to pin it (for example while wrapping up).
    |
    */

    'year' => (int) env('THROWBACK_YEAR', date('Y')),

    /*
    |--------------------------------------------------------------------------
    | Public Site
    |--------------------------------------------------------------------------
    |
    | Where members use VATSIM Recap (the web app in apps/web). The home page
    | of this API redirects there. Set RECAP_WEB_URL to http://localhost:8080
    | to land on the local web app instead.
    |
    */

    'web_url' => env('RECAP_WEB_URL', 'https://vatrecap.ferrlab.com'),

];

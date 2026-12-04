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

    /*
    |--------------------------------------------------------------------------
    | Queue Pace
    |--------------------------------------------------------------------------
    |
    | The web app tells a waiting member when their turn should come. That
    | estimate is the pace of the queue (seconds for it to move one position)
    | times the member's position. The pace is measured from the recaps
    | delivered last: `sample` is how many of them count. A small sample
    | follows the load of the moment closely but jumps around; a large one
    | is steadier and slower to notice a change.
    |
    | `default_seconds` is the pace assumed while too few recaps have been
    | delivered to measure one.
    |
    */

    'pace' => [
        'sample' => max(1, (int) env('RECAP_PACE_SAMPLE', 20)),
        'default_seconds' => 30,
    ],

];

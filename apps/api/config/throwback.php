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

];

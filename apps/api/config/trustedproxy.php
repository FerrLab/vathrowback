<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Trusted proxies
    |--------------------------------------------------------------------------
    |
    | Behind a reverse proxy that ends TLS, the app only sees plain HTTP. It
    | learns the real scheme, host and client address from the proxy's
    | X-Forwarded-* headers, and it only believes them when they come from a
    | proxy listed here. Without this, the admin panel builds http:// links
    | and its file uploads are rejected.
    |
    | "*" trusts the proxy the request came through. A comma-separated list
    | of addresses or ranges ("10.0.0.0/8, 172.16.0.0/12") trusts only those.
    | Empty trusts none, which is right when nothing sits in front of the app.
    |
    | The framework reads this key by itself (see TrustProxies). The Docker
    | image sets TRUSTED_PROXIES=*.
    |
    */

    'proxies' => env('TRUSTED_PROXIES'),

];

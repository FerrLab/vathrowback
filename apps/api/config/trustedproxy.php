<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Trusted proxies
    |--------------------------------------------------------------------------
    |
    | Behind a reverse proxy that ends TLS, the app only sees plain HTTP. It
    | learns the real scheme, host and visitor address from the proxy's
    | X-Forwarded-* headers, and it only believes them when the request
    | comes from an address listed here. Without this, the admin panel
    | builds http:// links and its file uploads are rejected.
    |
    | Anyone who can reach the app from a trusted address can forge those
    | headers, and so pick their own address for the login rate limit. Keep
    | the list as narrow as the network allows:
    |
    |   (empty)          Trust none. Right when nothing sits in front of the app.
    |   private_ranges   Trust private network addresses (10.0.0.0/8,
    |                    172.16.0.0/12, 192.168.0.0/16, loopback, link-local and
    |                    their IPv6 equivalents). The Docker image sets this: a
    |                    proxy in Docker or Kubernetes reaches the app from one
    |                    of them, a visitor from the internet never does.
    |   10.42.0.0/16     Trust only these addresses or ranges, comma-separated.
    |                    The best choice once you know where the proxy lives.
    |   *                Trust whoever connects. Only safe when the app cannot
    |                    be reached except through the proxy.
    |
    | The framework reads this key by itself (see TrustProxies). The headers
    | that are believed are set in bootstrap/app.php.
    |
    */

    'proxies' => env('TRUSTED_PROXIES'),

];

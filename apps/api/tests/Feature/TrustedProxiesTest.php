<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
 * Behind a reverse proxy, the app learns the visitor's address, scheme and host from the
 * X-Forwarded-* headers. It must believe them only when the request comes from a trusted proxy:
 * the login rate limit is keyed on the visitor's address, and links are built from the host.
 *
 * "private_ranges" is what the Docker image sets (see config/trustedproxy.php).
 */

beforeEach(function () {
    Route::get('/_seen', fn (Request $request) => [
        'ip' => $request->ip(),
        'secure' => $request->isSecure(),
        'root' => url('/'),
    ]);

    $this->forwarded = [
        'X-Forwarded-For' => '203.0.113.7',
        'X-Forwarded-Proto' => 'https',
        'X-Forwarded-Host' => 'recap-api.example.test',
        'X-Forwarded-Prefix' => '/elsewhere',
    ];
});

test('a proxy on a private network is believed', function () {
    config(['trustedproxy.proxies' => 'private_ranges']);

    $this->withServerVariables(['REMOTE_ADDR' => '10.42.0.5'])
        ->getJson('/_seen', $this->forwarded)
        ->assertExactJson([
            'ip' => '203.0.113.7',
            'secure' => true,
            // The host and scheme come from the proxy. The prefix does not: proxies pass
            // X-Forwarded-Prefix through untouched, so a visitor could set it.
            'root' => 'https://recap-api.example.test',
        ]);
});

test('a visitor who reaches the app directly cannot forge the headers', function () {
    config(['trustedproxy.proxies' => 'private_ranges']);

    $this->withServerVariables(['REMOTE_ADDR' => '198.51.100.20'])
        ->getJson('/_seen', $this->forwarded)
        ->assertExactJson([
            'ip' => '198.51.100.20',
            'secure' => false,
            'root' => config('app.url'),
        ]);
});

test('no proxy is believed when none is configured', function () {
    config(['trustedproxy.proxies' => null]);

    $this->withServerVariables(['REMOTE_ADDR' => '10.42.0.5'])
        ->getJson('/_seen', $this->forwarded)
        ->assertExactJson([
            'ip' => '10.42.0.5',
            'secure' => false,
            'root' => config('app.url'),
        ]);
});

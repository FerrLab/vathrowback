<?php

test('home redirects to the public site', function () {
    $response = $this->get(route('home'));

    $response->assertRedirect('https://vathrowback.ferrlab.com.br');
});

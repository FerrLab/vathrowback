<?php

test('home redirects to the public site', function () {
    $this->get(route('home'))->assertRedirect('https://vatrecap.ferrlab.com');
});

test('the public site can be changed in the configuration', function () {
    config(['throwback.web_url' => 'http://localhost:8080']);

    $this->get(route('home'))->assertRedirect('http://localhost:8080');
});

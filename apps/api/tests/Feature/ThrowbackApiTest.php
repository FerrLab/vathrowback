<?php

use App\Enum\Throwback\Status;
use App\Jobs\AssembleThrowback;
use App\Models\Throwback;
use Illuminate\Support\Facades\Queue;

beforeEach(function () {
    Queue::fake();
    config(['throwback.year' => 2026]);
});

test('creating a throwback stores it for the current year and queues assembly', function () {
    $this->postJson('/api/throwback/1234567')
        ->assertCreated()
        ->assertJsonPath('cid', '1234567')
        ->assertJsonPath('year', 2026);

    Queue::assertPushed(AssembleThrowback::class);
});

test('a throwback from a previous year is not returned', function () {
    Throwback::create(['cid' => '1234567', 'year' => 2025, 'status' => Status::DONE]);

    $this->getJson('/api/throwback/1234567')->assertNotFound();
});

test('a new throwback can be created when only a previous year exists', function () {
    Throwback::create(['cid' => '1234567', 'year' => 2025, 'status' => Status::DONE]);

    $this->postJson('/api/throwback/1234567')->assertCreated();

    expect(Throwback::where('cid', '1234567')->pluck('year')->sort()->values()->all())
        ->toBe([2025, 2026]);
});

test('only one throwback per cid and year can be created', function () {
    Throwback::create(['cid' => '1234567', 'status' => Status::CREATED]);

    $this->postJson('/api/throwback/1234567')->assertConflict();
});

test('the current year throwback is returned', function () {
    Throwback::create(['cid' => '1234567', 'year' => 2025, 'status' => Status::DONE]);
    Throwback::create(['cid' => '1234567', 'status' => Status::CREATED]);

    $this->getJson('/api/throwback/1234567')
        ->assertOk()
        ->assertJsonPath('year', 2026)
        ->assertJsonPath('status', 'created');
});

test('api errors are rendered as json', function () {
    $this->get('/api/throwback/not-a-cid')
        ->assertUnprocessable()
        ->assertJsonPath('message', 'CID must be numeric.');

    $this->get('/api/does-not-exist')->assertNotFound()->assertJsonStructure(['message']);
});

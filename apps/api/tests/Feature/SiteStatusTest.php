<?php

use App\Filament\Pages\SiteStatus;
use App\Models\Setting;
use App\Models\User;
use App\Services\SiteStatusService;
use Livewire\Livewire;

describe('site status service', function () {
    it('is open until someone closes it', function () {
        $site = app(SiteStatusService::class);

        expect($site->isOpen())->toBeTrue();

        $site->close();
        expect($site->isOpen())->toBeFalse();

        $site->open();
        expect($site->isOpen())->toBeTrue();
    });

    it('keeps the choice in the database, not only in the cache', function () {
        app(SiteStatusService::class)->close();

        cache()->flush();

        expect(app(SiteStatusService::class)->isOpen())->toBeFalse()
            ->and(Setting::count())->toBe(1);
    });

    it('says when the switch was last moved', function () {
        $site = app(SiteStatusService::class);

        expect($site->changedAt())->toBeNull();

        $this->travelTo(now()->setDate(2026, 12, 3)->setTime(9, 30));
        $site->close();

        expect($site->changedAt()->format('Y-m-d H:i'))->toBe('2026-12-03 09:30');
    });
});

describe('GET /api/site', function () {
    it('says the site is open by default', function () {
        $this->getJson('/api/site')->assertOk()->assertExactJson(['frontend_enabled' => true]);
    });

    it('follows the switch at once', function () {
        // The first answer is cached: closing the site must not wait for the cache to expire.
        $this->getJson('/api/site')->assertExactJson(['frontend_enabled' => true]);

        app(SiteStatusService::class)->close();
        $this->getJson('/api/site')->assertExactJson(['frontend_enabled' => false]);

        app(SiteStatusService::class)->open();
        $this->getJson('/api/site')->assertExactJson(['frontend_enabled' => true]);
    });

    it('keeps serving recaps while the site is closed: only the web app is switched off', function () {
        app(SiteStatusService::class)->close();

        $this->getJson('/api/throwback/queue')->assertOk();
    });
});

describe('admin page', function () {
    beforeEach(fn () => $this->actingAs(User::factory()->create(['email' => 'admin@ferrlab.com'])));

    it('shows the switch and where the site stands', function () {
        $this->get('/admin/site')
            ->assertOk()
            ->assertSee('Public site')
            ->assertSee('The site is open');

        app(SiteStatusService::class)->close();

        $this->get('/admin/site')->assertOk()->assertSee('The site is closed');
    });

    it('says since when, or that the switch was never moved', function () {
        $this->get('/admin/site')
            ->assertSee('The switch has never been moved')
            ->assertDontSee('since');

        $this->travelTo(now('UTC')->setDate(2026, 12, 3)->setTime(9, 30));
        app(SiteStatusService::class)->close();

        $this->get('/admin/site')->assertSee('Closed since 3 Dec 2026, 09:30 UTC');
    });

    it('closes and opens the site with the switch', function () {
        Livewire::test(SiteStatus::class)
            ->assertSet('data.frontend_enabled', true)
            ->set('data.frontend_enabled', false)
            ->assertNotified('The site is closed');

        expect(app(SiteStatusService::class)->isOpen())->toBeFalse();

        Livewire::test(SiteStatus::class)
            ->assertSet('data.frontend_enabled', false)
            ->set('data.frontend_enabled', true)
            ->assertNotified('The site is open');

        expect(app(SiteStatusService::class)->isOpen())->toBeTrue();
    });

    it('is closed to people outside the staff', function () {
        $this->actingAs(User::factory()->create(['email' => 'someone@example.com']));

        $this->get('/admin/site')->assertForbidden();
    });
});

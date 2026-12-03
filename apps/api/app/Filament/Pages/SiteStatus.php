<?php

namespace App\Filament\Pages;

use App\Services\SiteStatusService;
use Filament\Forms\Components\Toggle;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Schemas\Schema;
use Livewire\Attributes\Computed;

/**
 * The switch that opens and closes the public web app.
 *
 * The page only holds the switch. SiteStatusService stores where it stands, and the web app
 * reads that from GET /api/site.
 */
class SiteStatus extends Page
{
    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-globe-alt';

    protected static ?int $navigationSort = 1;

    protected static ?string $navigationLabel = 'Public site';

    protected static ?string $title = 'Public site';

    protected static ?string $slug = 'site';

    protected string $view = 'filament.pages.site-status';

    /**
     * @var array{frontend_enabled?: bool}|null
     */
    public ?array $data = [];

    public function mount(SiteStatusService $site): void
    {
        $this->form->fill(['frontend_enabled' => $site->isOpen()]);
    }

    public function getSubheading(): ?string
    {
        return 'Opens and closes the web app members use. The API and this panel are not affected.';
    }

    public function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Toggle::make('frontend_enabled')
                    ->label('Open to the public')
                    ->helperText('Takes effect at once for new visits. A page that is already open keeps what it shows until it is reloaded.')
                    ->onColor('success')
                    ->offColor('danger')
                    ->onIcon('heroicon-m-check')
                    ->offIcon('heroicon-m-wrench-screwdriver')
                    ->live()
                    ->afterStateUpdated(fn (bool $state) => $this->switchSite($state)),
            ])
            ->statePath('data');
    }

    #[Computed]
    public function isOpen(): bool
    {
        return (bool) ($this->data['frontend_enabled'] ?? true);
    }

    /**
     * "Since 3 Dec 2026, 09:30 UTC", or null while the switch has never been moved.
     */
    #[Computed]
    public function changedAt(): ?string
    {
        $changedAt = app(SiteStatusService::class)->changedAt();

        return $changedAt ? $changedAt->utc()->format('j M Y, H:i').' UTC' : null;
    }

    public function webUrl(): string
    {
        return (string) config('throwback.web_url');
    }

    private function switchSite(bool $open): void
    {
        app(SiteStatusService::class)->set($open);

        unset($this->isOpen, $this->changedAt);

        Notification::make()
            ->title($open ? 'The site is open' : 'The site is closed')
            ->body($open
                ? 'Visitors see the landing page again.'
                : 'Visitors now see the "under construction" screen.')
            ->{$open ? 'success' : 'warning'}()
            ->send();
    }
}

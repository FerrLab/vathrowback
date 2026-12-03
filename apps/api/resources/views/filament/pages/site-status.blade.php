@php
    /** @var \App\Filament\Pages\SiteStatus $this */
    $open = $this->isOpen;
    $since = $this->changedAt;
@endphp

<x-filament-panels::page>
    <x-filament::section
        :heading="$open ? 'The site is open' : 'The site is closed'"
        :description="$open
            ? 'Visitors see the landing page and can ask for their recap.'
            : 'Visitors see the “under construction” screen, which sends them to @f3rrl4b on Instagram.'"
        :icon="$open ? 'heroicon-o-check-circle' : 'heroicon-o-wrench-screwdriver'"
        :icon-color="$open ? 'success' : 'warning'"
    >
        {{ $this->form }}

        <p style="margin-top: 1rem; font-size: 0.875rem; color: var(--gray-500);">
            @if ($since)
                {{ $open ? 'Open' : 'Closed' }} since {{ $since }}.
            @else
                The switch has never been moved: a new installation starts open.
            @endif

            <a
                href="{{ $this->webUrl() }}"
                target="_blank"
                rel="noopener"
                style="color: var(--primary-600); font-weight: 600; text-decoration: underline;"
            >See the site</a>
        </p>
    </x-filament::section>
</x-filament-panels::page>

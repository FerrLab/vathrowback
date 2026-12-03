@php
    /** @var \App\Filament\Pages\StatsimCoverage $this */
    $coverage = $this->coverage;
    $years = $this->years;
@endphp

<x-filament-panels::page>
    @include('filament.pages.statsim-coverage.styles')

    {{-- Refreshes on its own while days are queued or downloading. --}}
    <div class="sc-root" @if ($this->isDownloading) wire:poll.10s @endif>
        @include('filament.pages.statsim-coverage.summary', ['summary' => $coverage['summary'], 'downloading' => $this->isDownloading])

        <x-filament::section>
            <x-slot name="heading">{{ $coverage['year'] }}</x-slot>
            <x-slot name="description">Click a day to download it again.</x-slot>

            <x-slot name="afterHeader">
                <div class="sc-year-nav">
                    <x-filament::icon-button
                        icon="heroicon-m-chevron-left"
                        color="gray"
                        :label="'Show '.($coverage['year'] - 1)"
                        :disabled="$coverage['year'] <= $years['min']"
                        wire:click="showYear({{ $coverage['year'] - 1 }})"
                    />
                    <x-filament::icon-button
                        icon="heroicon-m-chevron-right"
                        color="gray"
                        :label="'Show '.($coverage['year'] + 1)"
                        :disabled="$coverage['year'] >= $years['max']"
                        wire:click="showYear({{ $coverage['year'] + 1 }})"
                    />
                </div>
            </x-slot>

            <div class="sc-months">
                @foreach ($coverage['months'] as $month)
                    @include('filament.pages.statsim-coverage.month', ['month' => $month, 'page' => $this])
                @endforeach
            </div>

            @include('filament.pages.statsim-coverage.legend')
        </x-filament::section>

        @include('filament.pages.statsim-coverage.gaps', ['gaps' => $this->gaps, 'unchecked' => $this->uncheckedDays])
    </div>
</x-filament-panels::page>

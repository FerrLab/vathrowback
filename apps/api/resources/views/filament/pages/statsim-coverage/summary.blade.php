{{--
    The numbers above the calendar.
    $summary: see StatsimCoverageService::forYear(). $downloading: a download is queued or running.
--}}
<div class="sc-summary">
    <x-filament::section compact>
        <p class="sc-stat-label">Downloaded</p>
        <p class="sc-stat-value">{{ $summary['percent'] }}%</p>
        <p class="sc-stat-note">{{ number_format($summary['done']) }} of {{ number_format($summary['expected']) }} days</p>
    </x-filament::section>

    <x-filament::section compact>
        <p class="sc-stat-label">Missing</p>
        <p class="sc-stat-value">{{ number_format($summary['missing']) }}</p>
        <p class="sc-stat-note">
            {{ $summary['missing'] === 0 ? 'No day left out' : \Illuminate\Support\Str::plural('day', $summary['missing']).' never downloaded' }}
        </p>
    </x-filament::section>

    <x-filament::section compact>
        <p class="sc-stat-label">Gaps at StatSim</p>
        <p class="sc-stat-value">{{ number_format($summary['empty_hours']) }}</p>
        <p class="sc-stat-note">
            {{ $summary['incomplete'] === 0
                ? 'No hour without flights'
                : \Illuminate\Support\Str::plural('hour', $summary['empty_hours']).' without flights, on '.number_format($summary['incomplete']).' '.\Illuminate\Support\Str::plural('day', $summary['incomplete']) }}
        </p>
    </x-filament::section>

    <x-filament::section compact>
        <p class="sc-stat-label">Failed</p>
        <p @class(['sc-stat-value', 'sc-stat-value-danger' => $summary['failed'] > 0])>{{ number_format($summary['failed']) }}</p>
        <p class="sc-stat-note">{{ $summary['failed'] === 0 ? 'Nothing to retry' : 'Click a red day to retry it' }}</p>
    </x-filament::section>

    <x-filament::section compact>
        <p class="sc-stat-label">In the queue</p>
        <p class="sc-stat-value">{{ number_format($summary['in_progress']) }}</p>
        <p class="sc-stat-note">{{ $downloading ? 'Downloading, updates every 10 seconds' : 'No download running' }}</p>
    </x-filament::section>

    <x-filament::section compact>
        <p class="sc-stat-label">Flights</p>
        <p class="sc-stat-value">{{ number_format($summary['flights']) }}</p>
        <p class="sc-stat-note" title="A flight over midnight counts on both days.">Per day, added up</p>
    </x-filament::section>
</div>

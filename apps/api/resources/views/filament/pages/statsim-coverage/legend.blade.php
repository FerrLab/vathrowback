{{-- What each colour of the calendar means. --}}
<ul class="sc-legend" aria-label="Legend">
    @foreach (\App\Enum\StatsimFlightDownload\CoverageState::cases() as $state)
        <li title="{{ $state->label() }}">
            <span class="sc-day sc-day-{{ $state->value }} sc-day-swatch" aria-hidden="true"></span>
            {{ $state->legend() }}
        </li>
    @endforeach
</ul>

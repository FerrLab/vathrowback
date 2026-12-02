{{--
    One month of the coverage calendar.
    $month: number, name and weeks (rows of seven cells, Monday first; null cells are padding).
    $page: the StatsimCoverage page, for the text of each day.
--}}
<div class="sc-month">
    <h3 class="sc-month-name">{{ $month['name'] }}</h3>

    <table class="sc-grid">
        <thead>
            <tr>
                @foreach (['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as $weekday)
                    <th scope="col"><abbr title="{{ $weekday }}">{{ $weekday[0] }}</abbr></th>
                @endforeach
            </tr>
        </thead>
        <tbody>
            @foreach ($month['weeks'] as $week)
                <tr>
                    @foreach ($week as $day)
                        <td>
                            @if ($day)
                                @php($label = $page->describeDay($day))

                                @if ($day['state']->canDownload())
                                    <button
                                        type="button"
                                        class="sc-day sc-day-{{ $day['state']->value }}"
                                        title="{{ $label }}"
                                        aria-label="{{ $label }}. Download again."
                                        wire:click="mountAction('{{ \App\Filament\Actions\DownloadStatsimDayAction::NAME }}', { date: '{{ $day['date'] }}' })"
                                    >{{ $day['day'] }}</button>
                                @else
                                    <span class="sc-day sc-day-{{ $day['state']->value }}" title="{{ $label }}" aria-label="{{ $label }}">{{ $day['day'] }}</span>
                                @endif
                            @endif
                        </td>
                    @endforeach
                </tr>
            @endforeach
        </tbody>
    </table>
</div>

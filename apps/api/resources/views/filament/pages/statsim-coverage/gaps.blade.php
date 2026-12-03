{{--
    The gaps in StatSim's own records, as a list.
    $gaps: StatsimGapService::gaps() for the year. $unchecked: downloaded days never checked.
--}}
<x-filament::section>
    <x-slot name="heading">Gaps at StatSim</x-slot>
    <x-slot name="description">
        Hours for which StatSim has no flights. They cannot be downloaded: a flight flown in these hours is in no recap.
    </x-slot>

    @if ($unchecked > 0)
        <p class="sc-gaps-note">
            {{ number_format($unchecked) }} downloaded {{ \Illuminate\Support\Str::plural('day', $unchecked) }}
            {{ $unchecked === 1 ? 'was' : 'were' }} never checked for gaps. Run <code>php artisan statsim:gaps</code> to check them.
        </p>
    @endif

    @if ($gaps->isEmpty())
        <p class="sc-gaps-empty">No gap in the days checked.</p>
    @else
        <table class="sc-gaps">
            <thead>
                <tr>
                    <th scope="col">From (UTC)</th>
                    <th scope="col">To (UTC)</th>
                    <th scope="col" class="sc-gaps-number">Hours</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($gaps as $gap)
                    <tr>
                        <td>{{ $gap->from->format('D j M Y, H:i') }}</td>
                        <td>{{ $gap->to->format('D j M Y, H:i') }}</td>
                        <td class="sc-gaps-number">{{ number_format($gap->hours()) }}</td>
                    </tr>
                @endforeach
            </tbody>
            <tfoot>
                <tr>
                    <th scope="row" colspan="2">{{ number_format($gaps->count()) }} {{ \Illuminate\Support\Str::plural('gap', $gaps->count()) }}</th>
                    <td class="sc-gaps-number">{{ number_format($gaps->sum(fn ($gap) => $gap->hours())) }}</td>
                </tr>
            </tfoot>
        </table>
    @endif
</x-filament::section>

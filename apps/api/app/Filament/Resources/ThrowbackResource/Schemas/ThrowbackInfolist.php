<?php

namespace App\Filament\Resources\ThrowbackResource\Schemas;

use App\Models\Throwback;
use App\Support\Duration;
use Closure;
use Filament\Infolists\Components\TextEntry;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

/**
 * The view page of a throwback: the record, then the stats the web app shows for it.
 */
class ThrowbackInfolist
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Throwback')
                ->columns(4)
                ->columnSpanFull()
                ->schema([
                    TextEntry::make('cid')->label('CID')->copyable(),
                    TextEntry::make('year'),
                    TextEntry::make('status')->badge()->state(fn (Throwback $record) => $record->status->value),
                    TextEntry::make('created_at')->dateTime(),
                ]),

            Section::make('Stats')
                ->description('Calculated from the flights and ATC sessions listed below. "Recalculate stats" runs the calculation again.')
                ->columns(4)
                ->columnSpanFull()
                ->visible(fn (Throwback $record) => $record->stats !== null)
                ->schema([
                    self::stat('Online', fn (array $stats) => Duration::human($stats['totals']['online_seconds'])),
                    self::stat('Airborne', fn (array $stats) => Duration::human($stats['totals']['airborne_seconds'])),
                    self::stat('On frequency', fn (array $stats) => Duration::human($stats['totals']['atc_seconds'])),
                    self::stat('Active days', fn (array $stats) => $stats['totals']['active_days']),
                    self::stat('Flights', fn (array $stats) => number_format($stats['totals']['flights'])),
                    self::stat('ATC sessions', fn (array $stats) => number_format($stats['totals']['atc_sessions'])),
                    self::stat('Distance', fn (array $stats) => number_format($stats['totals']['distance_nm']).' nm'),
                    self::stat('Airports / countries', fn (array $stats) => "{$stats['totals']['airports']} / {$stats['totals']['countries']}"),
                    self::stat('Home base', fn (array $stats) => $stats['airports']['home']['icao'] ?? null),
                    self::stat('Top route', fn (array $stats) => ($top = $stats['routes']['top'] ?? null)
                        ? "{$top['departure']} → {$top['destination']} ×{$top['count']}"
                        : null),
                    self::stat('Most flown type', fn (array $stats) => $stats['fleet']['top'][0]['icao'] ?? null),
                    self::stat('Home position', fn (array $stats) => $stats['atc']['home']['callsign'] ?? null),
                    self::stat('Archetype', fn (array $stats) => $stats['archetype']['key'] ?? null),
                    self::stat('Last year', fn (array $stats) => ($previous = $stats['previous'] ?? null)
                        ? Duration::human($previous['online_seconds']).", {$previous['flights']} flights"
                        : null),
                ]),
        ]);
    }

    /**
     * One value read from the stats document. A dash is shown when it is missing.
     *
     * @param  Closure(array): mixed  $value
     */
    private static function stat(string $label, Closure $value): TextEntry
    {
        return TextEntry::make('stat_'.str($label)->snake())
            ->label($label)
            ->placeholder('—')
            ->state(fn (Throwback $record) => $record->stats ? $value($record->stats) : null);
    }
}

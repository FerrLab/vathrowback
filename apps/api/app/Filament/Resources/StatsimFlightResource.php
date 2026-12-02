<?php

namespace App\Filament\Resources;

use App\Filament\Concerns\ReadOnlyResource;
use App\Filament\Filters\DateRangeFilter;
use App\Filament\Filters\TextFilter;
use App\Filament\Resources\StatsimFlightResource\Pages;
use App\Models\StatsimFlight;
use Filament\Actions\ViewAction;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables;
use Filament\Tables\Enums\PaginationMode;
use Filament\Tables\Table;

/**
 * Every VATSIM flight downloaded from StatSim, for all members (millions of rows in a full year).
 *
 * Built for that size: no search box and no page count, only filters that use an index,
 * applied with a button. Which days are downloaded is on the "StatSim coverage" page.
 */
class StatsimFlightResource extends Resource
{
    use ReadOnlyResource;

    protected static ?string $model = StatsimFlight::class;

    protected static string|\UnitEnum|null $navigationGroup = 'Data';

    protected static \BackedEnum|null|string $navigationIcon = 'heroicon-o-cloud-arrow-down';

    protected static ?int $navigationSort = 4;

    protected static ?string $navigationLabel = 'StatSim flights';

    protected static ?string $modelLabel = 'StatSim flight';

    protected static ?string $pluralModelLabel = 'StatSim flights';

    protected static ?string $slug = 'statsim-flights';

    protected static ?string $recordTitleAttribute = 'callsign';

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('vatsimid')->label('CID')->copyable(),
                Tables\Columns\TextColumn::make('callsign'),
                Tables\Columns\TextColumn::make('departure')->label('Dep')->placeholder('—'),
                Tables\Columns\TextColumn::make('destination')->label('Dest')->placeholder('—'),
                // StatSim sends the full equipment string ("A320/M-SDE3FGHIRWY/LB1"): show the type.
                Tables\Columns\TextColumn::make('aircraft')->placeholder('—')
                    ->formatStateUsing(fn (?string $state) => explode('/', (string) $state)[0])
                    ->tooltip(fn (?string $state) => $state),
                Tables\Columns\TextColumn::make('altitude')->toggleable(),
                Tables\Columns\TextColumn::make('loggedOn')->label('Logged on')->dateTime()->sortable(),
                Tables\Columns\TextColumn::make('departed')->dateTime()->placeholder('—')->toggleable(),
                Tables\Columns\TextColumn::make('arrived')->dateTime()->placeholder('—')->toggleable(),
                Tables\Columns\TextColumn::make('id')->label('StatSim ID')->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('loggedOn', 'desc')
            ->filters([
                TextFilter::exact('cid', 'CID', 'vatsimid', uppercase: false),
                TextFilter::startsWith('callsign', 'Callsign starts with', 'callsign'),
                TextFilter::exact('airport', 'Airport (ICAO)', ['departure', 'destination']),
                DateRangeFilter::make('logged_on', 'loggedOn', 'Logged on'),
            ])
            ->deferFilters()
            ->paginationMode(PaginationMode::Simple)
            ->paginated([25, 50, 100])
            ->recordActions([
                ViewAction::make(),
            ]);
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->components([
            TextEntry::make('vatsimid')->label('CID'),
            TextEntry::make('callsign'),
            TextEntry::make('departure')->placeholder('—'),
            TextEntry::make('destination')->placeholder('—'),
            TextEntry::make('aircraft')->placeholder('—'),
            TextEntry::make('altitude')->placeholder('—'),
            TextEntry::make('loggedOn')->label('Logged on')->dateTime(),
            TextEntry::make('departed')->dateTime()->placeholder('—'),
            TextEntry::make('arrived')->dateTime()->placeholder('—'),
            TextEntry::make('id')->label('StatSim ID'),
            TextEntry::make('route')->placeholder('—')->columnSpanFull(),
        ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListStatsimFlights::route('/'),
        ];
    }
}

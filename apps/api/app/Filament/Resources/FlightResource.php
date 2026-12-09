<?php

namespace App\Filament\Resources;

use App\Filament\Concerns\ReadOnlyResource;
use App\Filament\Filters\TextFilter;
use App\Filament\Filters\ThrowbackFilter;
use App\Filament\Resources\FlightResource\Pages;
use App\Models\Flight;
use App\Support\Duration;
use Filament\Actions\ViewAction;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

/**
 * The flights copied into throwbacks: what each member's statistics are calculated from.
 * Each one is a member's connection to VATSIM as a pilot, with the flight plan found for it.
 */
class FlightResource extends Resource
{
    use ReadOnlyResource;

    protected static ?string $model = Flight::class;

    protected static string|\UnitEnum|null $navigationGroup = 'Data';

    protected static \BackedEnum|null|string $navigationIcon = 'heroicon-o-paper-airplane';

    protected static ?int $navigationSort = 2;

    protected static ?string $recordTitleAttribute = 'callsign';

    public static function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query->with('throwback:id,cid,year'))
            ->columns([
                Tables\Columns\TextColumn::make('throwback.cid')->label('CID')
                    ->url(fn (Flight $record) => ThrowbackResource::getUrl('view', ['record' => $record->throwback_id]))
                    ->color('primary'),
                Tables\Columns\TextColumn::make('throwback.year')->label('Year')->toggleable(isToggledHiddenByDefault: true),
                Tables\Columns\TextColumn::make('callsign')->searchable()->sortable(),
                Tables\Columns\TextColumn::make('departure')->label('Dep')->searchable()->sortable(),
                Tables\Columns\TextColumn::make('destination')->label('Dest')->searchable()->sortable(),
                Tables\Columns\TextColumn::make('aircraft')->sortable(),
                Tables\Columns\TextColumn::make('altitude')->toggleable(),
                Tables\Columns\TextColumn::make('distance')->numeric()->suffix(' nm')->sortable()
                    ->color(fn ($state) => (int) $state === 0 ? 'warning' : null)
                    ->tooltip(fn ($state) => (int) $state === 0 ? 'An airport of this flight is not in the airports table' : null),
                Tables\Columns\TextColumn::make('flight_time')->label('Time')->sortable()
                    ->formatStateUsing(fn ($state) => Duration::human($state)),
                Tables\Columns\TextColumn::make('departed')->dateTime()->sortable(),
                Tables\Columns\TextColumn::make('arrived')->dateTime()->sortable()->toggleable(isToggledHiddenByDefault: true),
                Tables\Columns\TextColumn::make('source_id')->label('Connection ID')->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('departed', 'desc')
            ->filters([
                ThrowbackFilter::cid(),
                ThrowbackFilter::year(),
                TextFilter::exact('airport', 'Airport (ICAO)', ['departure', 'destination']),
                TextFilter::exact('aircraft', 'Aircraft type', 'aircraft'),
                Tables\Filters\Filter::make('missing_distance')
                    ->label('Without a distance')
                    ->toggle()
                    ->query(fn (Builder $query) => $query->where('distance', 0)),
            ])
            ->recordActions([
                ViewAction::make(),
            ]);
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->components([
            TextEntry::make('throwback.cid')->label('CID'),
            TextEntry::make('callsign'),
            TextEntry::make('departure'),
            TextEntry::make('destination'),
            TextEntry::make('aircraft'),
            TextEntry::make('altitude'),
            TextEntry::make('distance')->suffix(' nm'),
            TextEntry::make('flight_time')->label('Time')->formatStateUsing(fn ($state) => Duration::human($state)),
            TextEntry::make('departed')->dateTime(),
            TextEntry::make('arrived')->dateTime(),
            TextEntry::make('logged_on')->dateTime(),
            TextEntry::make('source_id')->label('Connection ID'),
            TextEntry::make('route')->columnSpanFull(),
        ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListFlights::route('/'),
        ];
    }
}

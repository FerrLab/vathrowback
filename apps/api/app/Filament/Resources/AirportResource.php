<?php

namespace App\Filament\Resources;

use App\Filament\Filters\TextFilter;
use App\Filament\Resources\AirportResource\Pages;
use App\Models\Airport;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class AirportResource extends Resource
{
    protected static ?string $model = Airport::class;

    protected static string|\UnitEnum|null $navigationGroup = 'Data';

    protected static \BackedEnum|null|string $navigationIcon = 'heroicon-o-map-pin';

    protected static ?int $navigationSort = 6;

    protected static ?string $recordTitleAttribute = 'icao';

    /** Continent codes used by OurAirports. */
    private const CONTINENTS = [
        'AF' => 'Africa',
        'AN' => 'Antarctica',
        'AS' => 'Asia',
        'EU' => 'Europe',
        'NA' => 'North America',
        'OC' => 'Oceania',
        'SA' => 'South America',
    ];

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('icao')->label('ICAO')->searchable()->sortable(),
                Tables\Columns\TextColumn::make('name')->searchable()->sortable()->wrap(),
                Tables\Columns\TextColumn::make('city')->searchable()->sortable(),
                Tables\Columns\TextColumn::make('country')->sortable()->placeholder('—'),
                Tables\Columns\TextColumn::make('continent')->sortable()->placeholder('—')
                    ->formatStateUsing(fn (string $state) => self::CONTINENTS[$state] ?? $state),
                Tables\Columns\TextColumn::make('latitude')->numeric(decimalPlaces: 4),
                Tables\Columns\TextColumn::make('longitude')->numeric(decimalPlaces: 4),
                Tables\Columns\TextColumn::make('altitude')->suffix(' ft')->numeric()->sortable(),
                Tables\Columns\TextColumn::make('updated_at')->dateTime()->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('icao')
            ->filters([
                Tables\Filters\SelectFilter::make('continent')->options(self::CONTINENTS),
                TextFilter::exact('country', 'Country (two letters)', 'country'),
                // Airports imported before these columns existed: import the file again to fill them.
                Tables\Filters\Filter::make('without_country')
                    ->label('Without a country')
                    ->toggle()
                    ->query(fn (Builder $query) => $query->whereNull('country')),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListAirports::route('/'),
        ];
    }
}

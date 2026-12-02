<?php

namespace App\Filament\Resources;

use App\Filament\Resources\AirportResource\Pages;
use App\Models\Airport;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class AirportResource extends Resource
{
    protected static ?string $model = Airport::class;

    protected static string|\UnitEnum|null $navigationGroup = 'Data';

    protected static \BackedEnum|null|string $navigationIcon = 'heroicon-o-map-pin';

    protected static ?string $recordTitleAttribute = 'icao';

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('icao')->label('ICAO')->searchable()->sortable(),
                Tables\Columns\TextColumn::make('name')->searchable()->sortable()->wrap(),
                Tables\Columns\TextColumn::make('city')->searchable()->sortable(),
                Tables\Columns\TextColumn::make('latitude')->numeric(decimalPlaces: 4),
                Tables\Columns\TextColumn::make('longitude')->numeric(decimalPlaces: 4),
                Tables\Columns\TextColumn::make('altitude')->suffix(' ft')->numeric()->sortable(),
                Tables\Columns\TextColumn::make('updated_at')->dateTime()->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('icao');
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListAirports::route('/'),
        ];
    }
}

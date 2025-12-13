<?php

namespace App\Filament\Resources\ThrowbackResource\RelationManagers;

use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables;
use Filament\Tables\Table;

class FlightAircraftRankingRelationManager extends RelationManager
{
    protected static string $relationship = 'flightAircraftRanking';

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('icao')
            ->columns([
                Tables\Columns\TextColumn::make('icao')->searchable()->sortable()->label('ICAO'),
                Tables\Columns\TextColumn::make('operations')->numeric()->sortable(),
                Tables\Columns\TextColumn::make('total_distance')->label('Total Distance')->numeric()->sortable(),
                Tables\Columns\TextColumn::make('total_duration')->label('Total Duration')->sortable(),
            ])
            ->filters([
            ])
            ->headerActions([
            ])
            ->actions([
            ])
            ->bulkActions([
            ]);
    }
}

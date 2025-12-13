<?php

namespace App\Filament\Resources\ThrowbackResource\RelationManagers;

use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables;
use Filament\Tables\Table;

class FlightPairRankingRelationManager extends RelationManager
{
    protected static string $relationship = 'flightPairRanking';

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('departure')
            ->columns([
                Tables\Columns\TextColumn::make('departure')->label('Departure')->searchable()->sortable(),
                Tables\Columns\TextColumn::make('destination')->label('Destination')->searchable()->sortable(),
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

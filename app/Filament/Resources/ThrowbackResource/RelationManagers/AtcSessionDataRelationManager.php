<?php

namespace App\Filament\Resources\ThrowbackResource\RelationManagers;

use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables;
use Filament\Tables\Table;

class AtcSessionDataRelationManager extends RelationManager
{
    protected static string $relationship = 'atcSessionData';

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('callsign')
            ->columns([
                Tables\Columns\TextColumn::make('callsign')->searchable()->sortable(),
                Tables\Columns\TextColumn::make('date')->date()->sortable(),
                Tables\Columns\TextColumn::make('sessions')->numeric()->sortable(),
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

<?php

namespace App\Filament\Resources\ThrowbackResource\RelationManagers;

use App\Support\Duration;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables;
use Filament\Tables\Table;

class FlightsRelationManager extends RelationManager
{
    protected static string $relationship = 'flights';

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('callsign')
            ->columns([
                Tables\Columns\TextColumn::make('id')->toggleable()->sortable(),
                Tables\Columns\TextColumn::make('callsign')->searchable()->sortable(),
                Tables\Columns\TextColumn::make('departure')->label('Dep')->sortable(),
                Tables\Columns\TextColumn::make('destination')->label('Dest')->sortable(),
                Tables\Columns\TextColumn::make('aircraft')->sortable(),
                Tables\Columns\TextColumn::make('altitude')->numeric()->toggleable(isToggledHiddenByDefault: true),
                Tables\Columns\TextColumn::make('distance')->numeric()->suffix(' nm')->sortable()->toggleable(),
                Tables\Columns\TextColumn::make('flight_time')->label('Time')->sortable()->toggleable()
                    ->formatStateUsing(fn ($state) => Duration::human($state)),
                Tables\Columns\TextColumn::make('departed')->dateTime()->sortable()->toggleable(),
                Tables\Columns\TextColumn::make('created_at')->dateTime()->since()->label('Created')->toggleable(isToggledHiddenByDefault: true),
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

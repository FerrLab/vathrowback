<?php

namespace App\Filament\Resources;

use App\Enum\Throwback\Status as ThrowbackStatus;
use App\Filament\Actions\RecalculateThrowbackStatsAction;
use App\Filament\Resources\ThrowbackResource\Pages;
use App\Filament\Resources\ThrowbackResource\RelationManagers\AtcSessionDataRelationManager;
use App\Filament\Resources\ThrowbackResource\RelationManagers\AtcSessionRankingsRelationManager;
use App\Filament\Resources\ThrowbackResource\RelationManagers\AtcSessionsRelationManager;
use App\Filament\Resources\ThrowbackResource\RelationManagers\FetchTasksRelationManager;
use App\Filament\Resources\ThrowbackResource\RelationManagers\FlightAircraftRankingRelationManager;
use App\Filament\Resources\ThrowbackResource\RelationManagers\FlightDepartureAirportRankingRelationManager;
use App\Filament\Resources\ThrowbackResource\RelationManagers\FlightDestinationAirportRankingRelationManager;
use App\Filament\Resources\ThrowbackResource\RelationManagers\FlightPairRankingRelationManager;
use App\Filament\Resources\ThrowbackResource\RelationManagers\FlightsRelationManager;
use App\Filament\Resources\ThrowbackResource\Schemas\ThrowbackInfolist;
use App\Models\Throwback;
use App\Support\Duration;
use Filament\Forms;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables;
use BackedEnum;
use Filament\Tables\Table;
use Filament\Actions as Actions;

class ThrowbackResource extends Resource
{
    protected static ?string $model = Throwback::class;

    protected static BackedEnum|string|null $navigationIcon = 'heroicon-o-chart-bar';

    protected static string|\UnitEnum|null $navigationGroup = 'Data';

    protected static ?int $navigationSort = 1;

    /**
     * Shown on the view page: the throwback and its stats.
     */
    public static function infolist(Schema $schema): Schema
    {
        return ThrowbackInfolist::configure($schema);
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Forms\Components\TextInput::make('cid')->required()->maxLength(255),
            Forms\Components\TextInput::make('year')->required()->numeric()
                ->minValue(2000)->maxValue(2100)
                ->default(fn () => Throwback::currentYear()),
            Forms\Components\Select::make('status')
                ->options(
                    collect(ThrowbackStatus::cases())->mapWithKeys(fn($c) => [$c->value => ucfirst($c->value)])->all()
                )
                ->required(),
            Forms\Components\TextInput::make('job_batch_id')->maxLength(255)->label('Job Batch ID')
                ->helperText('Optional, set when background jobs are queued.'),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('id')->sortable()->toggleable(),
                Tables\Columns\TextColumn::make('cid')->searchable()->sortable(),
                Tables\Columns\TextColumn::make('year')->sortable(),
                Tables\Columns\TextColumn::make('status')->badge()->colors([
                    'gray' => fn($state) => in_array($state, ['created', 'queued']),
                    'warning' => 'fetching',
                    'info' => 'building',
                    'success' => 'done',
                ])->sortable(),
                Tables\Columns\TextColumn::make('online_seconds')->label('Online')->sortable()->placeholder('—')
                    ->formatStateUsing(fn ($state) => Duration::human($state)),
                Tables\Columns\TextColumn::make('flights_total')->label('Flights')->placeholder('—')
                    ->state(fn (Throwback $record) => data_get($record->stats, 'totals.flights')),
                Tables\Columns\TextColumn::make('archetype')->badge()->color('gray')->placeholder('—')
                    ->state(fn (Throwback $record) => data_get($record->stats, 'archetype.key'))
                    ->toggleable(isToggledHiddenByDefault: true),
                Tables\Columns\TextColumn::make('job_batch_id')->label('Batch')->toggleable(
                    isToggledHiddenByDefault: true
                ),
                Tables\Columns\IconColumn::make('batch_cancelled')->boolean()->label('Batch Cancelled')->toggleable(
                    isToggledHiddenByDefault: true
                ),
                Tables\Columns\TextColumn::make('batch_progress')->label('Progress %')->toggleable(
                    isToggledHiddenByDefault: true
                ),
                Tables\Columns\TextColumn::make('created_at')->dateTime()->sortable(),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('status')
                    ->options(collect(ThrowbackStatus::cases())->mapWithKeys(fn ($c) => [$c->value => ucfirst($c->value)])->all()),
                Tables\Filters\SelectFilter::make('year')
                    ->options(fn () => Throwback::query()->distinct()->orderByDesc('year')->pluck('year', 'year')->all()),
            ])
            ->actions([
                Actions\EditAction::make(),
                Actions\ViewAction::make(),
                RecalculateThrowbackStatsAction::make(),
                Actions\DeleteAction::make(),
            ])
            ->bulkActions([
                Actions\BulkActionGroup::make([
                    Actions\DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [
            FlightsRelationManager::class,
            AtcSessionsRelationManager::class,
            FetchTasksRelationManager::class,
            AtcSessionRankingsRelationManager::class,
            AtcSessionDataRelationManager::class,
            FlightDepartureAirportRankingRelationManager::class,
            FlightDestinationAirportRankingRelationManager::class,
            FlightPairRankingRelationManager::class,
            FlightAircraftRankingRelationManager::class,
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListThrowbacks::route('/'),
            'create' => Pages\CreateThrowback::route('/create'),
            'edit' => Pages\EditThrowback::route('/{record}/edit'),
            'view' => Pages\ViewThrowback::route('/{record}'),
        ];
    }
}

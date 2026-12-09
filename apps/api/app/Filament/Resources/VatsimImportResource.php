<?php

namespace App\Filament\Resources;

use App\Enum\VatsimImport\Status;
use App\Filament\Concerns\ReadOnlyResource;
use App\Filament\Resources\VatsimImportResource\Pages;
use App\Models\VatsimImport;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

/**
 * The imports of VATSIM's data files: what the recaps are built from, and up to when it goes.
 * "Import data" on the page starts a new one, the same as `php artisan vatsim:import`.
 */
class VatsimImportResource extends Resource
{
    use ReadOnlyResource;

    protected static ?string $model = VatsimImport::class;

    protected static string|\UnitEnum|null $navigationGroup = 'Data';

    protected static \BackedEnum|null|string $navigationIcon = 'heroicon-o-cloud-arrow-down';

    protected static ?int $navigationSort = 4;

    protected static ?string $navigationLabel = 'VATSIM data';

    protected static ?string $modelLabel = 'VATSIM import';

    protected static ?string $pluralModelLabel = 'VATSIM data';

    protected static ?string $slug = 'vatsim-data';

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('status')->badge()
                    ->formatStateUsing(fn (Status $state) => $state->label())
                    ->color(fn (Status $state) => $state->color())
                    ->tooltip(fn (VatsimImport $record) => $record->error),
                Tables\Columns\TextColumn::make('data_from')->label('Data from')->dateTime()->placeholder('—'),
                Tables\Columns\TextColumn::make('data_to')->label('Data to')->dateTime()->placeholder('—'),
                Tables\Columns\TextColumn::make('connections')->numeric(),
                Tables\Columns\TextColumn::make('flight_plans')->label('Flight plans')->numeric(),
                Tables\Columns\TextColumn::make('started_at')->label('Started')->dateTime()->placeholder('—'),
                Tables\Columns\TextColumn::make('completed_at')->label('Finished')->dateTime()->placeholder('—'),
                Tables\Columns\TextColumn::make('source')->limit(60)->tooltip(fn (VatsimImport $record) => $record->source)->toggleable(),
                Tables\Columns\TextColumn::make('error')->limit(80)->placeholder('—')->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('id', 'desc')
            // An import takes minutes: the page follows it.
            ->poll('10s');
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListVatsimImports::route('/'),
        ];
    }
}

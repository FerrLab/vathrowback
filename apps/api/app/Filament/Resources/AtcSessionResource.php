<?php

namespace App\Filament\Resources;

use App\Filament\Concerns\ReadOnlyResource;
use App\Filament\Filters\ThrowbackFilter;
use App\Filament\Resources\AtcSessionResource\Pages;
use App\Models\AtcSession;
use App\Support\AtcCallsign;
use App\Support\Duration;
use App\Support\LikePattern;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

/**
 * The ATC sessions read from the VATSIM data for each throwback.
 */
class AtcSessionResource extends Resource
{
    use ReadOnlyResource;

    protected static ?string $model = AtcSession::class;

    protected static string|\UnitEnum|null $navigationGroup = 'Data';

    protected static \BackedEnum|null|string $navigationIcon = 'heroicon-o-signal';

    protected static ?int $navigationSort = 3;

    protected static ?string $navigationLabel = 'ATC Sessions';

    protected static ?string $modelLabel = 'ATC session';

    protected static ?string $pluralModelLabel = 'ATC sessions';

    protected static ?string $slug = 'atc-sessions';

    protected static ?string $recordTitleAttribute = 'callsign';

    public static function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query->with('throwback:id,cid,year'))
            ->columns([
                Tables\Columns\TextColumn::make('throwback.cid')->label('CID')
                    ->url(fn (AtcSession $record) => ThrowbackResource::getUrl('view', ['record' => $record->throwback_id]))
                    ->color('primary'),
                Tables\Columns\TextColumn::make('throwback.year')->label('Year')->toggleable(isToggledHiddenByDefault: true),
                Tables\Columns\TextColumn::make('callsign')->searchable()->sortable(),
                Tables\Columns\TextColumn::make('facility')->badge()
                    ->state(fn (AtcSession $record) => AtcCallsign::facility($record->callsign))
                    ->color(fn (?string $state) => match ($state) {
                        'TWR' => 'success',
                        'APP', 'DEP' => 'info',
                        'CTR', 'FSS' => 'warning',
                        default => 'gray',
                    }),
                Tables\Columns\TextColumn::make('logged_on')->dateTime()->sortable(),
                Tables\Columns\TextColumn::make('logged_off')->dateTime()->sortable(),
                Tables\Columns\TextColumn::make('duration')->sortable()
                    ->formatStateUsing(fn ($state) => Duration::human($state)),
                Tables\Columns\TextColumn::make('source_id')->label('Connection ID')->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('logged_on', 'desc')
            ->filters([
                ThrowbackFilter::cid(),
                ThrowbackFilter::year(),
                Tables\Filters\SelectFilter::make('facility')
                    ->options(AtcCallsign::FACILITIES)
                    ->query(fn (Builder $query, array $data) => $query->when(
                        $data['value'] ?? null,
                        fn (Builder $query, $suffix) => $query->whereRaw('callsign'.LikePattern::CLAUSE, [LikePattern::endsWith('_'.$suffix)]),
                    )),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListAtcSessions::route('/'),
        ];
    }
}

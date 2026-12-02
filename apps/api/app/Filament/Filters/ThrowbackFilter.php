<?php

namespace App\Filament\Filters;

use App\Models\Throwback;
use Filament\Forms\Components\TextInput;
use Filament\Tables\Filters\Filter;
use Filament\Tables\Filters\SelectFilter;
use Illuminate\Database\Eloquent\Builder;

/**
 * Filters for tables whose rows belong to a throwback through a `throwback_id` column
 * (flights, ATC sessions).
 */
class ThrowbackFilter
{
    /**
     * Rows of one member's throwbacks.
     */
    public static function cid(): Filter
    {
        return Filter::make('cid')
            ->schema([TextInput::make('cid')->label('CID')->numeric()])
            ->query(fn (Builder $query, array $data) => $query->when(
                $data['cid'] ?? null,
                fn (Builder $query, $cid) => $query->whereIn('throwback_id', Throwback::where('cid', $cid)->select('id')),
            ))
            ->indicateUsing(fn (array $data) => ($data['cid'] ?? null) ? "CID: {$data['cid']}" : null);
    }

    /**
     * Rows of the throwbacks of one edition.
     */
    public static function year(): SelectFilter
    {
        return SelectFilter::make('year')
            ->options(fn () => Throwback::query()->distinct()->orderByDesc('year')->pluck('year', 'year')->all())
            ->query(fn (Builder $query, array $data) => $query->when(
                $data['value'] ?? null,
                fn (Builder $query, $year) => $query->whereIn('throwback_id', Throwback::where('year', $year)->select('id')),
            ));
    }
}

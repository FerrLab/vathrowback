<?php

namespace App\Filament\Filters;

use Carbon\CarbonImmutable;
use Filament\Forms\Components\DatePicker;
use Filament\Tables\Filters\Filter;
use Illuminate\Database\Eloquent\Builder;

class DateRangeFilter
{
    /**
     * Two date fields that keep rows whose $column falls on or between the days picked (UTC).
     */
    public static function make(string $name, string $column, string $label): Filter
    {
        return Filter::make($name)
            ->schema([
                DatePicker::make('from')->label("{$label} from"),
                DatePicker::make('until')->label("{$label} until"),
            ])
            ->query(fn (Builder $query, array $data) => $query
                ->when($data['from'] ?? null, fn (Builder $query, $day) => $query->where($column, '>=', self::day($day)->startOfDay()))
                ->when($data['until'] ?? null, fn (Builder $query, $day) => $query->where($column, '<=', self::day($day)->endOfDay())))
            ->indicateUsing(fn (array $data) => array_filter([
                ($data['from'] ?? null) ? "{$label} from ".self::day($data['from'])->toDateString() : null,
                ($data['until'] ?? null) ? "{$label} until ".self::day($data['until'])->toDateString() : null,
            ]));
    }

    private static function day(string $value): CarbonImmutable
    {
        return CarbonImmutable::parse(substr($value, 0, 10), 'UTC');
    }
}

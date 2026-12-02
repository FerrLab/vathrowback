<?php

namespace App\Filament\Filters;

use App\Support\LikePattern;
use Filament\Forms\Components\TextInput;
use Filament\Tables\Filters\Filter;
use Illuminate\Database\Eloquent\Builder;

/**
 * Text-field filters that can use an index, unlike the table search (which matches anywhere
 * in the text). Use them on large tables.
 */
class TextFilter
{
    /**
     * Keeps rows where one of $columns equals the text typed.
     *
     * @param  string|array<int, string>  $columns
     */
    public static function exact(string $name, string $label, string|array $columns, bool $uppercase = true): Filter
    {
        return self::make($name, $label, $uppercase, fn (Builder $query, string $value) => $query->where(
            fn (Builder $query) => collect($columns)->each(fn (string $column) => $query->orWhere($column, $value)),
        ));
    }

    /**
     * Keeps rows where $column starts with the text typed.
     */
    public static function startsWith(string $name, string $label, string $column, bool $uppercase = true): Filter
    {
        return self::make($name, $label, $uppercase, fn (Builder $query, string $value) => $query->whereRaw(
            $query->getGrammar()->wrap($column).LikePattern::CLAUSE,
            [LikePattern::startsWith($value)],
        ));
    }

    private static function make(string $name, string $label, bool $uppercase, \Closure $apply): Filter
    {
        $clean = fn (array $data): string => $uppercase
            ? strtoupper(trim((string) ($data['value'] ?? '')))
            : trim((string) ($data['value'] ?? ''));

        return Filter::make($name)
            ->schema([TextInput::make('value')->label($label)->maxLength(32)])
            ->query(fn (Builder $query, array $data) => $query->when($clean($data), $apply))
            ->indicateUsing(fn (array $data) => $clean($data) !== '' ? "{$label}: {$clean($data)}" : null);
    }
}

<?php

namespace App\Support;

/**
 * Builds LIKE patterns from text that must match literally.
 *
 * "%" and "_" are wildcards in LIKE. The escape character is "!" rather than a backslash,
 * because MySQL and SQLite disagree on what a backslash means inside a pattern.
 * Always pair a pattern with LikePattern::CLAUSE:
 *
 *     $query->whereRaw('callsign'.LikePattern::CLAUSE, [LikePattern::startsWith('TAP')]);
 */
class LikePattern
{
    public const CLAUSE = " like ? escape '!'";

    public static function startsWith(string $text): string
    {
        return self::escape($text).'%';
    }

    public static function endsWith(string $text): string
    {
        return '%'.self::escape($text);
    }

    public static function escape(string $text): string
    {
        return str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $text);
    }
}

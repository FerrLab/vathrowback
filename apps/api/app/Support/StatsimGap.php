<?php

namespace App\Support;

use Carbon\CarbonImmutable;

/**
 * A stretch of whole hours (UTC) for which StatSim has no flights.
 *
 * `to` is where the gap ends: the start of the first hour with flights again.
 */
final readonly class StatsimGap
{
    public function __construct(
        public CarbonImmutable $from,
        public CarbonImmutable $to,
    ) {}

    public function hours(): int
    {
        return (int) $this->from->diffInHours($this->to);
    }

    /**
     * The gap as hours of its day: "16:00–24:00". For a gap that stays inside one day.
     */
    public function hoursOfDay(): string
    {
        return $this->from->format('H:i').'–'.($this->to->isStartOfDay() ? '24:00' : $this->to->format('H:i'));
    }

    /**
     * Joins empty hours that follow each other into gaps, also over midnight.
     *
     * @param  iterable<CarbonImmutable>  $hours  the start of each empty hour, oldest first
     * @return array<int, self>
     */
    public static function fromHours(iterable $hours): array
    {
        $gaps = [];
        $from = $to = null;

        foreach ($hours as $hour) {
            if ($to?->equalTo($hour)) {
                $to = $hour->addHour();

                continue;
            }

            if ($from) {
                $gaps[] = new self($from, $to);
            }

            [$from, $to] = [$hour, $hour->addHour()];
        }

        if ($from) {
            $gaps[] = new self($from, $to);
        }

        return $gaps;
    }

    /**
     * The gaps of one day.
     *
     * @param  array<int, int>  $hours  the empty hours of the day (0 to 23)
     * @return array<int, self>
     */
    public static function onDay(CarbonImmutable $day, array $hours): array
    {
        sort($hours);

        return self::fromHours(array_map(fn (int $hour) => $day->startOfDay()->addHours($hour), $hours));
    }
}

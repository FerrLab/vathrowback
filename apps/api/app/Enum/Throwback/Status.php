<?php

namespace App\Enum\Throwback;

/**
 * The stages a recap goes through, from a member's request to the delivered recap.
 */
enum Status: string
{
    case CREATED = 'created';
    case QUEUED = 'queued';
    case FETCHING = 'fetching';
    case BUILDING = 'building';
    case DONE = 'done';

    /**
     * The stages before the delivery, in the order a recap goes through them.
     *
     * @return array<int, self>
     */
    public static function inFlight(): array
    {
        return [self::CREATED, self::QUEUED, self::FETCHING, self::BUILDING];
    }

    /** The name of the stage, as the admin panel shows it. */
    public function label(): string
    {
        return match ($this) {
            self::CREATED => 'Received',
            self::QUEUED => 'Queued',
            self::FETCHING => 'Fetching',
            self::BUILDING => 'Building',
            self::DONE => 'Delivered',
        };
    }

    /** What happens to a recap while it is in the stage. */
    public function does(): string
    {
        return match ($this) {
            self::CREATED => 'Waits for a worker to split the year into fetch jobs.',
            self::QUEUED => 'Waits for a StatSim worker to start on its fetch jobs.',
            self::FETCHING => 'Its flights and ATC sessions are read.',
            self::BUILDING => 'Its rankings and stats are worked out.',
            self::DONE => 'Ready for the member.',
        };
    }

    /** Nothing works on the recap in this stage: it waits for a free worker. */
    public function isWaiting(): bool
    {
        return $this === self::CREATED || $this === self::QUEUED;
    }

    /** The column of `throwbacks` that keeps the moment a recap first reached the stage. */
    public function enteredAtColumn(): string
    {
        return match ($this) {
            self::CREATED => 'created_at',
            self::QUEUED => 'queued_at',
            self::FETCHING => 'fetching_at',
            self::BUILDING => 'building_at',
            self::DONE => 'delivered_at',
        };
    }
}

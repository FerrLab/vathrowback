<?php

namespace App\Support;

/**
 * The queues the app puts jobs on.
 *
 * Whatever works the queues has to know all of them: Horizon (config/horizon.php, one supervisor
 * per queue) and the single local worker (the "queue" script in package.json and "dev" in
 * composer.json). QueuesTest fails when one of them forgets a queue.
 */
final class Queues
{
    /** Everything quick: building rankings and stats, importing airports. */
    public const DEFAULT = 'default';

    /** The fetch jobs of a recap, which read one member's flights and ATC sessions out of the VATSIM data. */
    public const FETCH = 'fetch';

    /**
     * The import of a VATSIM data file: millions of rows, for many minutes. On its own queue,
     * so it never holds back the recaps members are waiting for.
     */
    public const IMPORTS = 'imports';

    public const ALL = [self::DEFAULT, self::FETCH, self::IMPORTS];
}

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

    /** The fetch jobs of a recap, which ask StatSim for one member's flights and ATC sessions. */
    public const STATSIM = 'statsim';

    /**
     * The download of whole days of flights from StatSim. On its own queue, so a long download
     * never holds back the recaps members are waiting for, and so Horizon can limit it: five
     * days at a time.
     */
    public const STATSIM_DOWNLOADS = 'statsim-downloads';

    public const ALL = [self::DEFAULT, self::STATSIM, self::STATSIM_DOWNLOADS];
}

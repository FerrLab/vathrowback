<?php

namespace App\Services\Vatsim;

use Generator;
use RuntimeException;

/**
 * Reads the data files VATSIM sends: `connections_<year>.csv` and `flightplans_<year>.csv`,
 * loose, in a directory, or packed in a .tar or .tar.gz.
 *
 * The files have no header row:
 *
 *   connections   id, callsign, cid, type (1 pilot, 2 controller, 4 observer; missing in older files), connected at, disconnected at
 *   flight plans  connection id (0 when unknown), cid, flight rules, callsign, aircraft,
 *                 departure, destination, filed at
 *
 * An archive is read as a stream: it is never unpacked on disk, and a year is over a gigabyte.
 */
class VatsimDataFiles
{
    public const CONNECTIONS = 'connections';

    public const FLIGHT_PLANS = 'flight_plans';

    private const TAR_BLOCK = 512;

    private const READ_BYTES = 1 << 20;

    /**
     * Each data file found at `$path`, as its kind and its rows. The rows have to be read
     * before the next file is asked for.
     *
     * @return Generator<string, Generator<int, array<int, string>>>
     */
    public function open(string $path): Generator
    {
        if (is_dir($path)) {
            foreach (glob(rtrim($path, '/').'/*.csv') ?: [] as $file) {
                yield from $this->open($file);
            }

            return;
        }

        if (! is_file($path)) {
            throw new RuntimeException("There is no file at {$path}.");
        }

        if ($this->isArchive($path)) {
            yield from $this->openArchive($path);

            return;
        }

        if ($kind = $this->kind($path)) {
            $handle = fopen($path, 'rb');

            try {
                yield $kind => $this->rows($handle, filesize($path));
            } finally {
                fclose($handle);
            }
        }
    }

    /**
     * Which data a file holds, from its name. Null for a file that is not ours.
     */
    public function kind(string $name): ?string
    {
        $name = strtolower(basename($name));

        return match (true) {
            ! str_ends_with($name, '.csv') => null,
            // "connectios_2026.csv" is how one of VATSIM's archives spells it.
            str_starts_with($name, 'connectio') => self::CONNECTIONS,
            str_starts_with($name, 'flightplans'), str_starts_with($name, 'flight_plans') => self::FLIGHT_PLANS,
            default => null,
        };
    }

    private function isArchive(string $path): bool
    {
        return (bool) preg_match('/\.(tar|tgz|tar\.gz)$/i', $path) || $this->isGzip($path);
    }

    private function isGzip(string $path): bool
    {
        return file_get_contents($path, length: 2) === "\x1f\x8b";
    }

    private function openArchive(string $path): Generator
    {
        // compress.zlib:// also reads a file that is not compressed, so a plain .tar works too.
        $handle = fopen('compress.zlib://'.$path, 'rb');

        if ($handle === false) {
            throw new RuntimeException("Could not open the archive {$path}.");
        }

        try {
            while (($header = $this->read($handle, self::TAR_BLOCK)) !== '' && trim($header, "\0") !== '') {
                if (strlen($header) < self::TAR_BLOCK) {
                    throw new RuntimeException("The archive {$path} is cut short.");
                }

                $name = rtrim(substr($header, 0, 100), "\0");
                $size = (int) octdec(trim(substr($header, 124, 12), " \0"));
                $type = $header[156];
                $padding = (self::TAR_BLOCK - $size % self::TAR_BLOCK) % self::TAR_BLOCK;
                $kind = in_array($type, ['0', "\0"], true) ? $this->kind($name) : null;

                if ($kind === null) {
                    $this->skip($handle, $size + $padding);

                    continue;
                }

                $rows = $this->rows($handle, $size);

                yield $kind => $rows;

                // Whatever the caller left unread, so the next header is where we look for it.
                while ($rows->valid()) {
                    $rows->next();
                }

                $this->skip($handle, $padding);
            }
        } finally {
            fclose($handle);
        }
    }

    /**
     * The rows in the next `$bytes` bytes of the stream.
     *
     * @param  resource  $handle
     * @return Generator<int, array<int, string>>
     */
    private function rows($handle, int $bytes): Generator
    {
        $rest = '';

        while ($bytes > 0) {
            $chunk = $this->read($handle, min($bytes, self::READ_BYTES));

            if ($chunk === '') {
                throw new RuntimeException('The data file is cut short.');
            }

            $bytes -= strlen($chunk);
            $lines = explode("\n", $rest.$chunk);
            $rest = array_pop($lines);

            foreach ($lines as $line) {
                if (($line = rtrim($line, "\r")) !== '') {
                    yield str_getcsv($line, ',', '"', '');
                }
            }
        }

        if (($rest = rtrim($rest, "\r")) !== '') {
            yield str_getcsv($rest, ',', '"', '');
        }
    }

    /**
     * Reads exactly `$bytes` bytes, or less only at the end of the stream.
     *
     * @param  resource  $handle
     */
    private function read($handle, int $bytes): string
    {
        $data = '';

        while (strlen($data) < $bytes && ! feof($handle)) {
            $part = fread($handle, $bytes - strlen($data));

            if ($part === false) {
                break;
            }

            $data .= $part;
        }

        return $data;
    }

    /**
     * @param  resource  $handle
     */
    private function skip($handle, int $bytes): void
    {
        while ($bytes > 0 && ($part = $this->read($handle, min($bytes, self::READ_BYTES))) !== '') {
            $bytes -= strlen($part);
        }
    }
}

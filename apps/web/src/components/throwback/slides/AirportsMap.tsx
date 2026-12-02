import { useMemo } from 'react';
import type { AirportStats } from '@/types/throwback';
import { useTranslation } from '@/lib/i18n';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { MAP_THEMES, type MapPoint, type MapTheme } from '../mapData';
import { WorldMap } from '../WorldMap';

/** As in the design: every airport is a green dot and the home base is the white one with a halo. */
const THEME: MapTheme = { ...MAP_THEMES.dark, point: '#29B473', highlight: '#FFFFFF' };

/** The two continents with most airports stand out; the others are navy. */
const CHIP_TONES = ['bg-tb-blue/85', 'bg-[#1F8F5C]/90'];

/** "Where you landed": every airport visited on a world map, and the count for each continent. */
export function AirportsMap({ airports, className }: { airports: AirportStats; className?: string }) {
  const { t, language } = useTranslation();
  const text = t.slides.airports;
  const homeIcao = airports.home?.icao ?? null;

  const points = useMemo<MapPoint[]>(() => {
    const located = airports.points.filter((point) => Number.isFinite(point.lat) && Number.isFinite(point.lon));
    const busiest = Math.max(1, ...located.map((point) => point.movements));
    const dots = located.map((point) => {
      const isHome = point.icao === homeIcao;
      // Dot area follows the movements, so one busy hub does not dwarf everything else.
      return { lat: point.lat, lon: point.lon, highlight: isHome, size: isHome ? 3.4 : 1.3 + 1.7 * Math.sqrt(Math.max(0, point.movements) / busiest) };
    });
    // The list comes busiest first: the home base goes last so it is drawn on top.
    return [...dots.filter((dot) => !dot.highlight), ...dots.filter((dot) => dot.highlight)];
  }, [airports.points, homeIcao]);

  const continents = airports.continents.filter((continent) => continent.airports > 0);

  if (points.length === 0 && continents.length === 0) return null;

  return (
    <section className={cn('tb-glass flex min-w-0 flex-col gap-2 rounded-3xl px-4 py-3 lg:p-5', className)}>
      <h2 className="tb-eyebrow text-[11px] text-tb-subtle">{text.map}</h2>
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-5">
        {points.length > 0 && <WorldMap fit="world" points={points} width={322} height={130} theme={THEME} label={text.mapLabel} className="h-auto w-full lg:w-3/5 lg:shrink-0" />}
        {continents.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {continents.map((continent, index) => (
              <li key={continent.code} className={cn('rounded-full px-2 py-[3px] text-[11px] font-semibold lg:px-2.5 lg:text-xs', CHIP_TONES[index] ?? 'bg-tb-navy/80')}>
                {t.common.continents[continent.code] ?? continent.code} <strong className="font-mono">{formatNumber(continent.airports, language)}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

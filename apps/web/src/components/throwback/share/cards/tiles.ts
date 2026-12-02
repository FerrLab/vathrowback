import type { Translations } from '@/lib/i18n/translations/en';
import { plural, type Plural, type ShareCardModel } from '../cardModel';
import type { CardTile } from './layout';

type Labels = Translations['share']['card']['labels'];

function counted(id: string, count: number, text: string, forms: Plural): CardTile | null {
  return count > 0 ? { id, label: plural(count, forms), value: text } : null;
}

/**
 * The figures a card can show, each one null when the member has nothing for it.
 * Cards list the ones they want in order of preference and `pick` the first that exist,
 * so a pilot who never controlled and a controller who never flew both get a full row.
 */
export function cardTiles(model: ShareCardModel, labels: Labels) {
  const { atc, topType } = model;

  /** Short label ("NM") and compact value: relabel it for wider tiles. */
  const distance: CardTile | null = model.flights > 0 ? { id: 'distance', label: labels.nm, value: model.text.distance } : null;
  const type: CardTile | null = topType ? { id: 'top-type', label: labels.topType, value: topType.icao } : null;
  /** Short label ("On freq"), with the home callsign as detail. */
  const onFrequency: CardTile | null = atc ? { id: 'atc', label: labels.onFreq, value: atc.time, detail: atc.callsign, atc: true } : null;

  return {
    flights: counted('flights', model.flights, model.text.flights, labels.flights),
    airports: counted('airports', model.airports, model.text.airports, labels.airports),
    countries: counted('countries', model.countries, model.text.countries, labels.countries),
    types: counted('types', model.types, model.text.types, labels.types),
    distance,
    topType: type,
    atc: onFrequency,
    sessions: atc ? counted('sessions', atc.sessions, String(atc.sessions), labels.sessions) : null,
    positions: atc ? counted('positions', atc.positions, String(atc.positions), labels.positions) : null,
  };
}

/** The first `max` tiles that exist. `null` and `false` entries are skipped. */
export function pick(candidates: (CardTile | null | false)[], max: number): CardTile[] {
  return candidates.filter((tile): tile is CardTile => Boolean(tile)).slice(0, max);
}

/** The same tile under another label, optionally with other changes: `relabel(tiles.distance, labels.nmFlown)`. */
export function relabel(tile: CardTile | null, label: string, changes: Partial<CardTile> = {}): CardTile | null {
  return tile ? { ...tile, label, ...changes } : null;
}

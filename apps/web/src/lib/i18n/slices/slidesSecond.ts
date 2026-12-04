/**
 * Texts of half of the slides, in English and Portuguese.
 * Both languages must have the same keys: `pt` is checked against `en`.
 *
 * Headlines come in two parts: `lead` is white, `accent` wears the logo gradient.
 */
const en = {
  routes: {
    headline: {
      /** Several routes, one clear favourite. */
      many: { lead: '{count} routes, one you', accent: "couldn't quit." },
      /** The favourite is at least 30% of all flights. */
      commuter: { lead: '{count} routes, but one', accent: 'ran the show.' },
      /** Several routes, none flown twice. */
      unique: { lead: '{count} routes,', accent: 'never the same one twice.' },
      /** A single route, flown more than once. */
      single: { lead: 'One route,', accent: 'flown {n} times.' },
      /** A single route, flown once. */
      once: { lead: 'One route, one flight.', accent: 'A clean start.' },
    },
    topRoute: 'Your #1 route',
    times: '×{n}',
    average: '{time} average',
    share: '{percent}% of your flights',
    /** The favourite "route" took off and landed at the same airport. */
    local: 'Out and back to the same runway',
    longest: 'Longest haul',
    shortest: 'Shortest hop',
    /** Longest and shortest are the same flight. */
    both: 'Longest haul, shortest hop',
    /** Added to a shortest hop of a few miles. */
    shortNote: 'Why?',
    network: 'Your network',
    routeCount: { one: '{count} route', other: '{count} routes' },
    topMap: 'Map of your most flown route, from {from} to {to}',
    localMap: 'Map of {airport}, where your most flown route starts and ends',
    networkMap: 'Map of your route network, with the busiest routes highlighted',
  },

  rhythm: {
    /** {day} is the weekday as a title ("Saturday"), {dayLower} the same in lower case. */
    headline: {
      morning: { lead: '{day} mornings', accent: 'were yours.' },
      afternoon: { lead: '{day} afternoons', accent: 'were yours.' },
      evening: { lead: '{day} evenings', accent: 'were yours.' },
      night: { lead: '{day} nights', accent: 'were yours.' },
      /** No peak hour. */
      dayOnly: { lead: '{day}', accent: 'was your day.' },
      /** No favourite weekday. */
      hourOnly: {
        morning: { lead: 'Mornings', accent: 'were yours.' },
        afternoon: { lead: 'Afternoons', accent: 'were yours.' },
        evening: { lead: 'Evenings', accent: 'were yours.' },
        night: { lead: 'Nights', accent: 'were yours.' },
      },
      fallback: { lead: 'You flew', accent: 'to your own beat.' },
    },
    activeDays: { one: 'Active on {days} day of the year.', other: 'Active on {days} days of the year.' },
    peakMonth: '{month} was peak season.',
    heatmap: 'Activity on every day of {year}. Active days: {days}.',
    dayTitle: { one: '{date}: {n} connection', other: '{date}: {n} connections' },
    less: 'Less',
    more: 'More',
    perMonth: 'Flights per month',
    streak: { one: '{n} day', other: '{n} days' },
    streakLabel: 'longest streak',
    favouriteDay: 'favourite day',
    peakHour: 'peak hour',
  },

  persona: {
    intro: 'Based on when, where and what you flew, you are',
    /** For members who only controlled. */
    introAtc: 'Based on your year on frequency, you are',
    number: 'No. {n} / {year}',
    top: 'Top {n}%',
    night: 'Night',
    avgLeg: 'Avg leg',
    hub: 'Hub',
    versus: 'You vs your {year}',
    hours: 'Hours',
    flights: 'Flights',
    airports: 'Airports',
    /** Shown instead of a percentage when last year's value was zero. */
    fresh: 'new',
    firstYear: 'First year in the logbook',
    firstYearNote: 'No earlier Recap to compare against, so {year} sets the bar.',
  },

  summary: {
    title: 'Pilot logbook · {year}',
    /** For members who only controlled. */
    titleAtc: 'Controller logbook · {year}',
    online: 'Total online',
    flights: 'Flights',
    airborne: 'Airborne',
    atc: 'ATC',
    /** The next two replace the flying totals for members who only controlled. */
    sessions: 'Sessions',
    positions: 'Positions',
    distance: 'Distance',
    airportsCountries: 'Airports / countries',
    mostFlown: 'Most flown',
    favouriteRoute: 'Favourite route',
    homePosition: 'Home position',
    archetype: 'Archetype',
    stampTop: 'See you in',
    stampBottom: 'Cleared',
    footnote: "Airborne time counts wheels-up to touchdown. Ground time isn't included.",
    /** For members who only controlled. */
    footnoteAtc: 'ATC time counts every session on frequency, from sign-on to sign-off.',
    /** Wide screens only, next to the logbook. */
    closing: { lead: "That's your {year},", accent: 'signed and stamped.' },
    share: 'Share my recap',
    replay: 'Replay',
    reset: 'Try another CID',
    /** The invitation under the buttons. {airspace} becomes the name of the product, set in bold. */
    airspace: {
      lead: 'Like what you see?',
      body: "Check out {airspace}, FerrLab's platform to run your virtual airline.",
      name: 'Airspace',
      opens: 'opens in a new tab',
    },
  },
};

const pt: typeof en = {
  routes: {
    headline: {
      many: { lead: '{count} rotas, e uma que', accent: 'virou vício.' },
      commuter: { lead: '{count} rotas, mas uma', accent: 'mandou no seu ano.' },
      unique: { lead: '{count} rotas,', accent: 'nenhuma repetida.' },
      single: { lead: 'Uma rota só,', accent: 'voada {n} vezes.' },
      once: { lead: 'Uma rota, um voo.', accent: 'Todo começo é assim.' },
    },
    topRoute: 'Sua rota nº 1',
    times: '×{n}',
    average: 'média de {time}',
    share: '{percent}% dos seus voos',
    local: 'Decolou e pousou na mesma pista',
    longest: 'Perna mais longa',
    shortest: 'Perna mais curta',
    both: 'A mais longa e a mais curta',
    shortNote: 'Pra quê?',
    network: 'Sua malha',
    routeCount: { one: '{count} rota', other: '{count} rotas' },
    topMap: 'Mapa da sua rota mais voada, de {from} para {to}',
    localMap: 'Mapa de {airport}, onde sua rota mais voada começa e termina',
    networkMap: 'Mapa da sua malha de rotas, com as mais voadas em destaque',
  },

  rhythm: {
    headline: {
      morning: { lead: 'As manhãs de {dayLower}', accent: 'foram suas.' },
      afternoon: { lead: 'As tardes de {dayLower}', accent: 'foram suas.' },
      evening: { lead: 'Os fins de tarde de {dayLower}', accent: 'foram seus.' },
      night: { lead: 'As noites de {dayLower}', accent: 'foram suas.' },
      dayOnly: { lead: '{day}', accent: 'foi o seu dia.' },
      hourOnly: {
        morning: { lead: 'As manhãs', accent: 'foram suas.' },
        afternoon: { lead: 'As tardes', accent: 'foram suas.' },
        evening: { lead: 'Os fins de tarde', accent: 'foram seus.' },
        night: { lead: 'As noites', accent: 'foram suas.' },
      },
      fallback: { lead: 'Você voou', accent: 'no seu próprio ritmo.' },
    },
    activeDays: { one: 'Você apareceu em {days} dia do ano.', other: 'Você apareceu em {days} dias do ano.' },
    peakMonth: '{month} foi a alta temporada.',
    heatmap: 'Atividade em cada dia de {year}. Dias ativos: {days}.',
    dayTitle: { one: '{date}: {n} conexão', other: '{date}: {n} conexões' },
    less: 'Menos',
    more: 'Mais',
    perMonth: 'Voos por mês',
    streak: { one: '{n} dia', other: '{n} dias' },
    streakLabel: 'maior sequência',
    favouriteDay: 'dia favorito',
    peakHour: 'horário de pico',
  },

  persona: {
    intro: 'Olhando quando, onde e o que você voou, você é',
    introAtc: 'Olhando o seu ano na frequência, você é',
    number: 'Nº {n} / {year}',
    top: 'Top {n}%',
    night: 'Noite',
    avgLeg: 'Perna média',
    hub: 'Hub',
    versus: 'Você vs. seu {year}',
    hours: 'Horas',
    flights: 'Voos',
    airports: 'Aeroportos',
    fresh: 'novo',
    firstYear: 'Primeiro ano na caderneta',
    firstYearNote: 'Sem Recap anterior para comparar: {year} vira a marca a ser batida.',
  },

  summary: {
    title: 'Caderneta de voo · {year}',
    titleAtc: 'Caderneta ATC · {year}',
    online: 'Total online',
    flights: 'Voos',
    airborne: 'Em voo',
    atc: 'ATC',
    sessions: 'Sessões',
    positions: 'Posições',
    distance: 'Distância',
    airportsCountries: 'Aeroportos / países',
    mostFlown: 'Mais voado',
    favouriteRoute: 'Rota favorita',
    homePosition: 'Posição de casa',
    archetype: 'Arquétipo',
    stampTop: 'Rumo a',
    stampBottom: 'Autorizado',
    footnote: 'O tempo em voo conta da decolagem ao pouso. Tempo em solo não entra.',
    footnoteAtc: 'O tempo de ATC conta cada sessão na frequência, do início ao fim.',
    closing: { lead: 'Esse foi o seu {year},', accent: 'assinado e carimbado.' },
    share: 'Compartilhar meu recap',
    replay: 'Ver de novo',
    reset: 'Outro CID',
    airspace: {
      lead: 'Gostou do que viu?',
      body: 'Conheça o {airspace}, a plataforma da FerrLab para operar a sua companhia aérea virtual.',
      name: 'Airspace',
      opens: 'abre em uma nova aba',
    },
  },
};

export const slidesSecond = { en, pt };

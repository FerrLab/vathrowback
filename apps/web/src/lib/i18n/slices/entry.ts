/**
 * Texts of the "entry" area (landing page, holding screen, intro), in English and Portuguese.
 * Both languages must have the same keys: `pt` is checked against `en`.
 *
 * Keys ending in One / Other are the singular and plural of the same sentence.
 */
const en = {
  /** Shown instead of the site while the staff have it closed (the switch in the admin panel). */
  construction: {
    eyebrow: 'NOTAM · Work in progress',
    /** `title` then `titleAccent` in the logo gradient. */
    title: 'Runway closed',
    titleAccent: 'for works.',
    lead: "Recap {year} is not cleared for take-off yet. The ground crew is still laying the runway, painting the centreline and counting the last flights.",
    /** {handle} becomes a link to the Instagram profile. */
    follow: 'Keep an eye on {handle} on Instagram: the opening will be announced there.',
    button: 'Follow {handle} on Instagram',
    reopens: 'This page opens by itself as soon as the runway does.',
  },
  /** The warning across the landing page about periods without flight data, and its dialog. */
  gaps: {
    label: 'Notice about the flight data',
    /** The reason, said first and set apart: the gaps are StatSim's, not ours and not the member's. */
    cause: 'StatSim, our source of flight data, was unavailable at times throughout {year}.',
    /** What follows from it, kept short: a phone shows the whole warning above the page. {hours} and {days} are numbers. */
    banner: 'Flights flown in those {hours} h (about {days} days) are not in your recap.',
    /** The same, when the hours are too few to count in days. */
    bannerShort: 'Flights flown then ({hours} h in total) are not in your recap.',
    action: 'See the dates',
    title: 'Missing flight data in {year}',
    lead: 'StatSim, where Recap reads its flights, was unavailable during the periods below and has no records of them. A flight flown in one of them is in no recap. Nothing is wrong with your account, and asking for your recap again will not bring those flights back.',
    from: 'From',
    to: 'To',
    duration: 'Duration',
    total: '{n} periods',
    totalOne: '1 period',
    utc: 'All times are UTC.',
    close: 'Close',
  },
  landing: {
    eyebrow: 'Recap · Year in review',
    /** Phone: under the big year. */
    tagline: 'Every flight, every frequency, every hold. Your year on the network, replayed.',
    /** Desktop headline: `title` then `titleAccent` in the logo gradient. */
    title: 'Your {year} on VATSIM,',
    titleAccent: 'replayed.',
    lead: 'Hours, routes, frequencies, streaks and the pilot you turned out to be. Enter your CID and get a recap made for sharing.',
    nav: 'Page sections',
    navNew: "What's new",
    navFormats: 'Share formats',
    navAbout: 'About the data',
    passTitle: 'Boarding pass',
    passFlight: 'FLT RCP{yy} · GATE {yy}',
    passFrom: 'From',
    passTo: 'To',
    cidLabel: 'Your VATSIM CID',
    cidHint: 'CID, up to 7 digits. No login needed.',
    submit: 'Replay my {year}',
    queueOne: '{count} pilot in the queue right now',
    queueOther: '{count} pilots in the queue right now',
    /** {time} is the measured pace of the queue: "18 s" or "3 min". */
    queuePace: 'about {time} each',
    queueEmpty: 'No queue right now: you are number one for departure.',
    /** The share cards drawn next to the desktop headline. */
    preview: {
      headline: 'My year on the network',
      flights: 'Flights',
      airports: 'Airports',
      pass: 'Boarding pass',
      topRoute: 'Most-flown route · {count}×',
      online: 'Online',
      flightsIn: 'flights in {year}',
    },
    whatsNew: {
      eyebrow: 'New this year',
      title: 'More of your year, more ways to show it off.',
      distance: {
        title: 'Distance, countries, extremes',
        text: 'Total nautical miles, laps around the Earth, your longest haul and your shortest hop.',
      },
      rhythm: {
        title: 'Your rhythm',
        text: 'A full-year heatmap, your busiest month, your longest streak and the hour you love to fly.',
      },
      archetype: {
        title: 'Your pilot archetype',
        text: 'A collectible card with your flying personality and where you rank in the community.',
      },
      game: {
        title: 'Guess while you hold',
        text: 'The queue is now a holding pattern with a mini-game. Your answer is revealed mid-replay.',
      },
      compare: {
        title: 'You vs your {year}',
        text: 'Flew last year too? See how your hours, flights and airports moved.',
      },
      share: {
        title: 'Share studio',
        text: 'Five sizes and three themes, ready for stories, feeds and Discord.',
      },
    },
    formats: {
      title: 'One recap, every format.',
      story: 'Stories',
      feed: 'Feed',
      square: 'Square',
      pass: 'Boarding pass',
      wide: 'X, Discord, forums',
    },
    footerNote: 'Built from public network data. No login needed, just your CID.',
  },

  holding: {
    title: 'Holding at {fix}',
    /** Under the title, one per stage. `sequence` needs the queue position. */
    sequence: 'Number {position} in sequence · expect further clearance {time}',
    waiting: 'Standing by for a slot in the sequence.',
    fetching: 'You are number one. Collecting your flights and ATC sessions.',
    building: 'Established on final. Turning your year into a replay.',
    checklist: 'Progress',
    /** Read by screen readers before each step. */
    stateDone: 'Done',
    stateActive: 'In progress',
    statePending: 'Up next',
    queueStep: 'Waiting in sequence',
    queueStepDone: 'Sequence cleared',
    queuePosition: 'Position {position} of {total}',
    queueUnknown: 'Waiting for a free slot',
    fetchStep: 'Pulling your flights from StatSim',
    fetchStepDone: 'Flights and ATC sessions on board',
    fetchProgress: 'Flights and ATC sessions · {percent}%',
    buildStep: 'Building your recap',
    buildDetail: 'Rankings, streaks and your archetype',
    gameEyebrow: 'While you hold',
    gameQuestion: 'Which type did you fly the most?',
    gamePick: 'Pick one. We reveal the answer on the fleet slide.',
    gameLocked: 'Locked in: {icao}. The answer drops on the fleet slide.',
    safeToClose: "Safe to close this page. Enter your CID again later and you'll pick up right here.",
  },

  intro: {
    eyebrow: 'Your recap is ready',
    /** Headline: `title` then `titleAccent` in the logo gradient. */
    title: 'Your {year}, from',
    titleAccent: 'pushback to shutdown.',
    tower: 'Recap Tower · {frequency}',
    /** What the tower says before, during and after the take-off roll. */
    atcReady: '"{callsign}, wind calm, runway {runway}, cleared for takeoff. Enjoy the ride."',
    atcRolling: '"{callsign}, runway {runway}, cleared for takeoff."',
    atcAirborne: '"{callsign}, contact departure."',
    slidesOne: '{count} slide',
    slidesOther: '{count} slides',
    minutesOne: 'About {count} minute',
    minutesOther: 'About {count} minutes',
    sound: 'Best with sound on',
    start: 'Start the replay',
    rolling: 'Rolling… V1… rotate',
    airborne: 'Positive rate, gear up',
    hintTouch: 'Tap or swipe to move between slides',
  },
};

const pt: typeof en = {
  construction: {
    eyebrow: 'NOTAM · Em obras',
    title: 'Pista fechada',
    titleAccent: 'para obras.',
    lead: 'O Recap {year} ainda não está autorizado a decolar. A equipe de solo segue assentando a pista, pintando o eixo e contando os últimos voos.',
    follow: 'Fique de olho em {handle} no Instagram: é lá que a abertura será anunciada.',
    button: 'Seguir {handle} no Instagram',
    reopens: 'Esta página abre sozinha assim que a pista abrir.',
  },
  gaps: {
    label: 'Aviso sobre os dados de voo',
    cause: 'O StatSim, nossa fonte de dados de voo, ficou indisponível várias vezes ao longo de {year}.',
    banner: 'Voos feitos nessas {hours} h (cerca de {days} dias) não entram no seu recap.',
    bannerShort: 'Voos feitos nesses períodos ({hours} h no total) não entram no seu recap.',
    action: 'Ver as datas',
    title: 'Dados de voo ausentes em {year}',
    lead: 'O StatSim, de onde o Recap lê os voos, ficou indisponível nos períodos abaixo e não tem registros deles. Um voo feito em um deles não aparece em nenhum recap. Não há nada errado com a sua conta, e pedir o recap de novo não traz esses voos de volta.',
    from: 'De',
    to: 'Até',
    duration: 'Duração',
    total: '{n} períodos',
    totalOne: '1 período',
    utc: 'Todos os horários estão em UTC.',
    close: 'Fechar',
  },
  landing: {
    eyebrow: 'Recap · Retrospectiva do ano',
    tagline: 'Cada voo, cada frequência, cada espera. Seu ano na rede, em replay.',
    title: 'Seu {year} na VATSIM,',
    titleAccent: 'em replay.',
    lead: 'Horas, rotas, frequências, dias seguidos no ar e o piloto que você mostrou ser. Digite seu CID e receba uma retrospectiva pronta para compartilhar.',
    nav: 'Seções da página',
    navNew: 'Novidades',
    navFormats: 'Formatos',
    navAbout: 'Sobre os dados',
    passTitle: 'Cartão de embarque',
    passFlight: 'VOO RCP{yy} · PORTÃO {yy}',
    passFrom: 'De',
    passTo: 'Para',
    cidLabel: 'Seu CID da VATSIM',
    cidHint: 'CID de até 7 dígitos. Sem login.',
    submit: 'Rever meu {year}',
    queueOne: '{count} piloto na fila agora',
    queueOther: '{count} pilotos na fila agora',
    queuePace: 'cerca de {time} cada',
    queueEmpty: 'Sem fila agora: você é o número um para decolagem.',
    preview: {
      headline: 'Meu ano na rede',
      flights: 'Voos',
      airports: 'Aeroportos',
      pass: 'Cartão de embarque',
      topRoute: 'Rota mais voada · {count}×',
      online: 'Online',
      flightsIn: 'voos em {year}',
    },
    whatsNew: {
      eyebrow: 'Novidades deste ano',
      title: 'Mais do seu ano, mais jeitos de mostrar.',
      distance: {
        title: 'Distância, países, extremos',
        text: 'Total de milhas náuticas, voltas ao redor da Terra, seu voo mais longo e seu pulo mais curto.',
      },
      rhythm: {
        title: 'Seu ritmo',
        text: 'Um mapa de calor do ano inteiro, seu mês mais movimentado, sua maior sequência de dias e a hora em que você mais gosta de voar.',
      },
      archetype: {
        title: 'Seu arquétipo de piloto',
        text: 'Um card colecionável com a sua personalidade no ar e a sua posição na comunidade.',
      },
      game: {
        title: 'Um palpite na espera',
        text: 'A fila virou um circuito de espera com minigame. A resposta aparece no meio do replay.',
      },
      compare: {
        title: 'Você contra o seu {year}',
        text: 'Voou no ano passado também? Veja como suas horas, voos e aeroportos mudaram.',
      },
      share: {
        title: 'Estúdio de compartilhamento',
        text: 'Cinco tamanhos e três temas, prontos para stories, feed e Discord.',
      },
    },
    formats: {
      title: 'Uma retrospectiva, todos os formatos.',
      story: 'Stories',
      feed: 'Feed',
      square: 'Quadrado',
      pass: 'Cartão de embarque',
      wide: 'X, Discord, fóruns',
    },
    footerNote: 'Feito com dados públicos da rede. Sem login, só o seu CID.',
  },

  holding: {
    title: 'Em espera sobre {fix}',
    sequence: 'Número {position} na sequência · nova autorização prevista para {time}',
    waiting: 'Aguardando uma vaga na sequência.',
    fetching: 'Você é o número um. Reunindo seus voos e sessões de ATC.',
    building: 'Estabilizado na final. Transformando seu ano em replay.',
    checklist: 'Progresso',
    stateDone: 'Concluído',
    stateActive: 'Em andamento',
    statePending: 'A seguir',
    queueStep: 'Aguardando na sequência',
    queueStepDone: 'Sequência liberada',
    queuePosition: 'Posição {position} de {total}',
    queueUnknown: 'Aguardando uma vaga livre',
    fetchStep: 'Buscando seus voos na StatSim',
    fetchStepDone: 'Voos e sessões de ATC a bordo',
    fetchProgress: 'Voos e sessões de ATC · {percent}%',
    buildStep: 'Montando seu recap',
    buildDetail: 'Rankings, sequências e seu arquétipo',
    gameEyebrow: 'Enquanto você espera',
    gameQuestion: 'Qual tipo de aeronave você mais voou?',
    gamePick: 'Escolha uma. A resposta aparece no slide da frota.',
    gameLocked: 'Palpite registrado: {icao}. A resposta sai no slide da frota.',
    safeToClose: 'Pode fechar esta página. Digite seu CID de novo mais tarde e você continua daqui.',
  },

  intro: {
    eyebrow: 'Seu recap está pronto',
    title: 'Seu {year}, do',
    titleAccent: 'pushback ao corte dos motores.',
    tower: 'Torre Recap · {frequency}',
    atcReady: '"{callsign}, vento calmo, pista {runway}, autorizado decolagem. Aproveite o voo."',
    atcRolling: '"{callsign}, pista {runway}, autorizado decolagem."',
    atcAirborne: '"{callsign}, chame o Controle de saída."',
    slidesOne: '{count} slide',
    slidesOther: '{count} slides',
    minutesOne: 'Cerca de {count} minuto',
    minutesOther: 'Cerca de {count} minutos',
    sound: 'Melhor com o som ligado',
    start: 'Iniciar o replay',
    rolling: 'Correndo na pista… V1… rotate',
    airborne: 'Subida positiva, trem em cima',
    hintTouch: 'Toque ou deslize para trocar de slide',
  },
};

export const entry = { en, pt };

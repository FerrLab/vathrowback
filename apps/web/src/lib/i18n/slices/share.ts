/**
 * Texts of the "share" area, in English and Portuguese.
 * Both languages must have the same keys: `pt` is checked against `en`.
 *
 * `{ one, other }` pairs are picked by count: "1 flight", "186 flights".
 * Labels inside `card` are written in sentence case; the cards set them in capitals where the design asks for it.
 */
const en = {
  title: 'Share your year',
  back: 'Back to the replay',
  preview: 'Preview of your card, {format} format',

  formatLabel: 'Format',
  formats: {
    story: { name: 'Story', hint: 'Instagram and WhatsApp stories' },
    feed: { name: 'Feed', hint: 'Instagram and Facebook feed' },
    square: { name: 'Square', hint: 'Profile posts and group chats' },
    landscape: { name: 'Boarding pass', hint: 'Boarding-pass style, great for forums' },
    wide: { name: 'Wide', hint: 'X, Discord and link previews' },
  },
  exportsAt: '{hint} · exports at {size}',

  themeLabel: 'Theme',
  themes: { night: 'Night', day: 'Daylight', brz: 'VATBRZ' },
  /** Under the theme pills. {email} becomes a link that opens a new e-mail. */
  themeRequest: 'If your division wants a theme too, send us your branding at {email}.',
  themeRequestSubject: 'A Recap theme for our division',

  includeLabel: 'Include',
  include: { cid: 'Show CID', archetype: 'Archetype', route: 'Top route' },
  routeNotInFormat: 'This format has no room for the route',

  captionLabel: 'Caption',
  copyCaption: 'Copy caption',
  caption: {
    text: 'My {year} on VATSIM: {stats}. Get yours at {site}',
    online: '{hours} online',
    flights: { one: '{n} flight', other: '{n} flights' },
    airports: { one: '{n} airport', other: '{n} airports' },
    atc: '{hours} on frequency',
  },
  shareTitle: 'VATSIM Recap {year}',

  actions: {
    save: 'Save image',
    download: 'Download PNG',
    share: 'Share to…',
    copyImage: 'Copy image',
    copyLink: 'Copy link',
    openInBrowser: 'Open in browser',
    inAppHint: "This app's browser can't share images. Open the page in your browser to share it.",
    busy: 'Preparing…',
  },
  heldImage: {
    hint: 'Press and hold the image, then save it to your photos.',
    done: 'Done',
    close: 'Close',
  },
  toasts: {
    saved: 'Image ready for departure. Check your downloads.',
    imageCopied: 'Image copied. Paste it wherever you like.',
    linkCopied: 'Link copied. Cleared to share.',
    captionCopied: 'Caption copied.',
    shareReady: 'Image ready. Tap "Share to…" once more.',
    shareFailed: "The share sheet wouldn't open. Save the image and send it from there.",
    imageFailed: "We couldn't build the image. Try again in a moment.",
    copyFailed: "Copying didn't work. Check your browser's permissions.",
  },

  card: {
    eyebrow: 'VATSIM Recap {year}',
    topPercent: 'Top {n}%',
    topPercentLong: 'Top {n}% of members by hours online',
    labels: {
      flights: { one: 'Flight', other: 'Flights' },
      airports: { one: 'Airport', other: 'Airports' },
      countries: { one: 'Country', other: 'Countries' },
      types: { one: 'Type', other: 'Types' },
      sessions: { one: 'Session', other: 'Sessions' },
      positions: { one: 'Position', other: 'Positions' },
      nm: 'NM',
      nmFlown: 'NM flown',
      topType: 'Top type',
      type: 'Type',
      mostFlown: 'Most flown',
      onFrequency: 'On frequency',
      onFreq: 'On freq',
      onRepeat: 'On repeat',
    },
    story: {
      kicker: 'My year on the network',
      kickerBrz: 'My year in Brazilian skies',
      days: "online. That's {days} days in the sky.",
      daysAtc: "online. That's {days} days on frequency.",
      short: 'online this year. Every minute counts.',
    },
    feed: {
      kicker: 'I spent {year} online for',
    },
    square: {
      sub: 'online this year',
    },
    pass: {
      title: 'Boarding pass · Year in review',
      flight: 'FLT TB{yy}',
      from: 'From',
      to: 'To',
      route: { one: 'My most-flown route of {year}, flown once.', other: 'My most-flown route of {year}, {n} times.' },
      yearLine: 'One whole year on the network, gate to gate.',
      timeOnline: 'Time online',
      atc: '{hours} on frequency',
    },
    wide: {
      eyebrow: 'My VATSIM Recap {year}',
      both: 'online as pilot and controller',
      pilot: 'online, wheels up and on the network',
      controller: 'online, keeping the frequency alive',
      flightsPerMonth: 'Flights per month',
      activityPerMonth: 'Activity per month',
    },
  },
};

const pt: typeof en = {
  title: 'Compartilhe seu ano',
  back: 'Voltar ao replay',
  preview: 'Prévia do seu card, formato {format}',

  formatLabel: 'Formato',
  formats: {
    story: { name: 'Story', hint: 'Stories do Instagram e do WhatsApp' },
    feed: { name: 'Feed', hint: 'Feed do Instagram e do Facebook' },
    square: { name: 'Quadrado', hint: 'Posts de perfil e grupos de conversa' },
    landscape: { name: 'Cartão de embarque', hint: 'Cara de cartão de embarque, ótimo para fóruns' },
    wide: { name: 'Wide', hint: 'X, Discord e prévias de link' },
  },
  exportsAt: '{hint} · exporta em {size}',

  themeLabel: 'Tema',
  themes: { night: 'Noturno', day: 'Diurno', brz: 'VATBRZ' },
  themeRequest: 'Se a sua divisão também quiser um tema, envie a identidade visual para {email}.',
  themeRequestSubject: 'Um tema do Recap para a nossa divisão',

  includeLabel: 'Incluir',
  include: { cid: 'Mostrar CID', archetype: 'Arquétipo', route: 'Rota favorita' },
  routeNotInFormat: 'Este formato não tem espaço para a rota',

  captionLabel: 'Legenda',
  copyCaption: 'Copiar legenda',
  caption: {
    text: 'Meu {year} na VATSIM: {stats}. Veja o seu em {site}',
    online: '{hours} online',
    flights: { one: '{n} voo', other: '{n} voos' },
    airports: { one: '{n} aeroporto', other: '{n} aeroportos' },
    atc: '{hours} na frequência',
  },
  shareTitle: 'VATSIM Recap {year}',

  actions: {
    save: 'Salvar imagem',
    download: 'Baixar PNG',
    share: 'Compartilhar…',
    copyImage: 'Copiar imagem',
    copyLink: 'Copiar link',
    openInBrowser: 'Abrir no navegador',
    inAppHint: 'O navegador deste app não compartilha imagens. Abra a página no seu navegador para compartilhar.',
    busy: 'Preparando…',
  },
  heldImage: {
    hint: 'Toque e segure a imagem, depois salve nas suas fotos.',
    done: 'Pronto',
    close: 'Fechar',
  },
  toasts: {
    saved: 'Imagem pronta para decolar. Confira seus downloads.',
    imageCopied: 'Imagem copiada. É só colar onde quiser.',
    linkCopied: 'Link copiado. Autorizado a compartilhar.',
    captionCopied: 'Legenda copiada.',
    shareReady: 'Imagem pronta. Toque em "Compartilhar…" mais uma vez.',
    shareFailed: 'O compartilhamento não abriu. Salve a imagem e envie por lá.',
    imageFailed: 'Não conseguimos montar a imagem. Tente de novo em instantes.',
    copyFailed: 'Não deu para copiar. Verifique as permissões do navegador.',
  },

  card: {
    eyebrow: 'VATSIM Recap {year}',
    topPercent: 'Top {n}%',
    topPercentLong: 'Top {n}% dos membros em horas online',
    labels: {
      flights: { one: 'Voo', other: 'Voos' },
      airports: { one: 'Aeroporto', other: 'Aeroportos' },
      countries: { one: 'País', other: 'Países' },
      types: { one: 'Tipo', other: 'Tipos' },
      sessions: { one: 'Sessão', other: 'Sessões' },
      positions: { one: 'Posição', other: 'Posições' },
      nm: 'NM',
      nmFlown: 'Milhas náut.',
      topType: 'Aeronave',
      type: 'Acft',
      mostFlown: 'Mais voada',
      onFrequency: 'Na frequência',
      onFreq: 'Na freq.',
      onRepeat: 'Ponte aérea',
    },
    story: {
      kicker: 'Meu ano na rede',
      kickerBrz: 'Meu ano nos céus do Brasil',
      days: 'online. São {days} dias no ar.',
      daysAtc: 'online. São {days} dias na frequência.',
      short: 'online neste ano. Cada minuto conta.',
    },
    feed: {
      kicker: 'Passei {year} online por',
    },
    square: {
      sub: 'online neste ano',
    },
    pass: {
      title: 'Cartão de embarque · Retrospectiva',
      flight: 'VOO TB{yy}',
      from: 'De',
      to: 'Para',
      route: { one: 'Minha rota mais voada de {year}: uma vez só.', other: 'Minha rota mais voada de {year}: {n} vezes.' },
      yearLine: 'Um ano inteiro na rede, de calço a calço.',
      timeOnline: 'Tempo online',
      atc: '{hours} na frequência',
    },
    wide: {
      eyebrow: 'Meu VATSIM Recap {year}',
      both: 'online como piloto e controlador',
      pilot: 'online, de trem recolhido e na rede',
      controller: 'online, mantendo a frequência viva',
      flightsPerMonth: 'Voos por mês',
      activityPerMonth: 'Atividade por mês',
    },
  },
};

export const share = { en, pt };

import { THROWBACK_YEAR } from '@/lib/edition';
import type { Translations } from './en';

export const pt: Translations = {
  // CIDInput
  cidInput: {
    title: "VATSIM Throwback",
    subtitle: `${THROWBACK_YEAR}`,
    queueStatus: "pessoas na fila",
    placeholder: "Digite seu CID",
    submit: "Ver Meu Throwback",
    loading: "Carregando...",
    footer: "Dados fornecidos por",
    tagline: "Seu ano nos céus virtuais, resumido lindamente",
    cidHint: "Seu VATSIM Certificate ID (até 7 dígitos)",
  },

  // Closing Announcement
  closing: {
    thankYou: "Obrigado!",
    message: "Este site fecha à meia-noite UTC após atender mais de",
    pilotsAndControllers: "5.200 pilotos e controladores",
    farewell: "Obrigado por voar e controlar conosco este ano. Nos vemos nos céus!",
    countdown: "Fecha em",
    days: "d",
    hours: "h",
    minutes: "m",
    seconds: "s",
  },
  
  // LoadingScreen
  loading: {
    title: "Gerando Seu Throwback",
    boardingTitle: "Preparando para o embarque...",
    boardingMessage: "Por favor, dirija-se ao portão. Seu throwback está sendo preparado.",
    fetchingTitle: "Obtendo seus dados de voo...",
    fetchingMessage: "Estamos buscando seus dados no StatSim. Aguarde!",
    buildingTitle: "Montando seu throwback...",
    buildingMessage: "Preparando sua experiência personalizada. Quase lá!",
    musicOn: "Música Ligada",
    musicOff: "Música Desligada",
    waitTime: "Devido ao alto tráfego e processamento extensivo de dados, cada throwback leva cerca de 2 minutos para ser gerado",
    closeReminder: "Você pode fechar esta página e voltar mais tarde - basta digitar seu CID novamente para verificar o status.",
    position: "Posição na fila",
    estimated: "Tempo estimado",
    minutes: "minutos",
    back: "Voltar",
  },
  
  // IntroAnimation
  intro: {
    welcome: "Bem-vindo",
    reviewYear: `Retrospectiva ${THROWBACK_YEAR}`,
    title: "Seu VATSIM Throwback",
    viewStats: "Ver Suas Estatísticas",
  },
  
  // SummarySlide
  summary: {
    title: `Seu Resumo de ${THROWBACK_YEAR}`,
    subtitle: "Um ano de excelência na aviação virtual",
    totalFlights: "Total de Voos",
    flightHours: "Horas de Voo",
    atcSessions: "Sessões ATC",
    atcHours: "Horas ATC",
    flights: "voos",
    hours: "horas",
    sessions: "sessões",
    thanks: `Obrigado por fazer parte da VATSIM em ${THROWBACK_YEAR}!`,
    seeYou: "Nos vemos nos céus no próximo ano",
    flightHoursDisclaimer: "As horas de voo refletem apenas o tempo efetivo em voo. O tempo no solo não está incluído.",
  },
  
  // AircraftSlide
  aircraft: {
    title: "Sua Frota",
    subtitle: "Você voou {count} tipos de aeronave por {hours} horas",
    fleetBreakdown: "Divisão da Frota",
    operations: "ops",
    heavy: "Pesado",
    medium: "Médio",
    business: "Executivo",
    general: "Geral",
    helicopter: "Helicóptero",
    other: "Outro",
  },
  
  // AirportsSlide
  airports: {
    title: "Seus Aeroportos",
    subtitle: "Você visitou {count} aeroportos pelo mundo",
    topDepartures: "Principais Partidas",
    topArrivals: "Principais Chegadas",
    deps: "partidas",
    arrs: "chegadas",
    airports: "Aeroportos",
    takeoffs: "Decolagens",
    landings: "Pousos",
  },
  
  // RoutesSlide
  routes: {
    title: "Suas Rotas",
    subtitle: "Seus caminhos mais frequentes pelos céus",
    flights: "voos",
    departure: "Partida",
    arrival: "Chegada",
    exploredRoutes: "Você explorou {count} rotas únicas este ano!",
  },
  
  // ControllerSlide
  controller: {
    title: "Torre de Controle",
    subtitle: "Você controlou {positions} posições por {hours} horas",
    positions: "Posições",
    sessions: "Sessões",
    hours: "Horas",
    sessionCount: "sessões",
  },
  
  // ShareButton
  share: {
    button: "Compartilhar",
    copied: "Copiado para a área de transferência!",
    description: `Compartilhe sua jornada VATSIM de ${THROWBACK_YEAR}`,
    topAchievements: "Principais Conquistas",
    favoritePosition: "Posição Favorita",
    mostFlownAircraft: "Aeronave Mais Voada",
    favoriteRoute: "Rota Favorita",
    times: "vezes",
    download: "Baixar",
  },
  
  // Navigation
  nav: {
    previous: "Anterior",
    next: "Próximo",
  },
  
  // Language
  language: {
    en: "English",
    pt: "Português",
  },
};

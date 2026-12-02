import { THROWBACK_YEAR } from '@/lib/edition';

export const en = {
  // CIDInput
  cidInput: {
    title: "VATSIM Throwback",
    subtitle: `${THROWBACK_YEAR}`,
    queueStatus: "people in the queue",
    placeholder: "Enter your CID",
    submit: "View My Throwback",
    loading: "Loading...",
    footer: "Data provided by",
    tagline: "Your year in virtual skies, wrapped up beautifully",
    cidHint: "Your VATSIM Certificate ID (up to 7 digits)",
  },

  // Closing Announcement
  closing: {
    thankYou: "Thank You!",
    message: "This site closes at midnight UTC after serving over",
    pilotsAndControllers: "5,200 pilots & controllers",
    farewell: "Thank you for flying and controlling with us this year. See you in the skies!",
    countdown: "Closing in",
    days: "d",
    hours: "h",
    minutes: "m",
    seconds: "s",
  },

  // LoadingScreen
  loading: {
    title: "Generating Your Throwback",
    boardingTitle: "Getting ready for boarding...",
    boardingMessage: "Please proceed to the gate. Your throwback is being prepared.",
    fetchingTitle: "Retrieving your flight data...",
    fetchingMessage: "We're fetching your data from StatSim. Hang tight!",
    buildingTitle: "Assembling your throwback...",
    buildingMessage: "Putting together your personalized experience. Almost there!",
    musicOn: "Music On",
    musicOff: "Music Off",
    waitTime: "Due to high traffic and extensive data processing, each throwback takes about 2 minutes to generate",
    closeReminder: "You can close this page and come back later - just enter your CID again to check your status.",
    position: "Position in queue",
    estimated: "Estimated wait",
    minutes: "minutes",
    back: "Back",
  },

  // IntroAnimation
  intro: {
    welcome: "Welcome",
    reviewYear: `${THROWBACK_YEAR} Year in Review`,
    title: "Your VATSIM Throwback",
    viewStats: "View Your Stats",
  },

  // SummarySlide
  summary: {
    title: `Your ${THROWBACK_YEAR} Summary`,
    subtitle: "A year of virtual aviation excellence",
    totalFlights: "Total Flights",
    flightHours: "Flight Hours",
    atcSessions: "ATC Sessions",
    atcHours: "ATC Hours",
    flights: "flights",
    hours: "hours",
    sessions: "sessions",
    thanks: `Thanks for being part of VATSIM in ${THROWBACK_YEAR}!`,
    seeYou: "See you in the skies next year",
    flightHoursDisclaimer: "Flight hours reflect only actual time in flight. Ground time is not included.",
  },

  // AircraftSlide
  aircraft: {
    title: "Your Fleet",
    subtitle: "You flew {count} aircraft types for {hours} hours",
    fleetBreakdown: "Fleet Breakdown",
    operations: "ops",
    heavy: "Heavy",
    medium: "Medium",
    business: "Business",
    general: "General",
    helicopter: "Helicopter",
    other: "Other",
  },

  // AirportsSlide
  airports: {
    title: "Your Airports",
    subtitle: "You visited {count} airports across the world",
    topDepartures: "Top Departures",
    topArrivals: "Top Arrivals",
    deps: "deps",
    arrs: "arrs",
    airports: "Airports",
    takeoffs: "Takeoffs",
    landings: "Landings",
  },

  // RoutesSlide
  routes: {
    title: "Your Routes",
    subtitle: "Your most frequented paths across the skies",
    flights: "flights",
    departure: "Departure",
    arrival: "Arrival",
    exploredRoutes: "You explored {count} unique routes this year!",
  },

  // ControllerSlide
  controller: {
    title: "Control Tower",
    subtitle: "You controlled {positions} positions for {hours} hours",
    positions: "Positions",
    sessions: "Sessions",
    hours: "Hours",
    sessionCount: "sessions",
  },

  // ShareButton
  share: {
    button: "Share",
    copied: "Copied to clipboard!",
    description: `Share your ${THROWBACK_YEAR} VATSIM journey`,
    topAchievements: "Top Achievements",
    favoritePosition: "Favorite Position",
    mostFlownAircraft: "Most Flown Aircraft",
    favoriteRoute: "Favorite Route",
    times: "times",
    download: "Download",
  },

  // Navigation
  nav: {
    previous: "Previous",
    next: "Next",
  },

  // Language
  language: {
    en: "English",
    pt: "Português",
  },
};

export type Translations = typeof en;

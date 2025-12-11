export const en = {
  // CIDInput
  cidInput: {
    title: "VATSIM Throwback",
    subtitle: "2024",
    queueStatus: "people in the queue",
    placeholder: "Enter your CID",
    submit: "View My Throwback",
    loading: "Loading...",
    footer: "Data provided by",
  },
  
  // LoadingScreen
  loading: {
    title: "Generating Your Throwback",
    preparing: "Preparing your personalized experience...",
    waitTime: "Due to high traffic and extensive data processing, each throwback takes about 8 minutes to generate",
    closeReminder: "You can close this page and come back later - just enter your CID again to check your status.",
    position: "Position in queue",
    estimated: "Estimated wait",
    minutes: "minutes",
    back: "Back",
  },
  
  // IntroAnimation
  intro: {
    welcome: "Welcome",
    reviewYear: "Let's review your 2024 on VATSIM",
  },
  
  // SummarySlide
  summary: {
    title: "Your 2024 Summary",
    subtitle: "A year of virtual aviation excellence",
    totalFlights: "Total Flights",
    flightHours: "Flight Hours",
    atcSessions: "ATC Sessions",
    atcHours: "ATC Hours",
    flights: "flights",
    hours: "hours",
    sessions: "sessions",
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
    topDestinations: "Top Destinations",
    operations: "operations",
  },
  
  // RoutesSlide
  routes: {
    title: "Your Routes",
    subtitle: "Your most frequented paths across the skies",
    flights: "flights",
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
    button: "Share Your Throwback",
    copied: "Copied to clipboard!",
    description: "Share your 2024 VATSIM journey",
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

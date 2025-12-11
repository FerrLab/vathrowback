export interface ATCSessionRanking {
  id: number;
  throwback_id: number;
  callsign: string;
  sessions: number;
  total_duration: number;
}

export interface FlightAircraftRanking {
  id: number;
  throwback_id: number;
  icao: string;
  operations: number;
  total_distance: number;
  total_duration: number;
}

export interface DepartureRanking {
  id: number;
  throwback_id: number;
  icao: string;
  departures: number;
  total_distance: number;
  total_duration: number;
}

export interface ArrivalRanking {
  id: number;
  throwback_id: number;
  icao: string;
  arrivals: number;
  total_distance: number;
  total_duration: number;
}

export interface FlightPairRanking {
  id: number;
  throwback_id: number;
  departure: string;
  destination: string;
  operations: number;
  total_distance: number;
  total_duration: number;
}

export interface ThrowbackData {
  id: number;
  cid: string;
  status: string;
  atc_session_rankings: ATCSessionRanking[];
  flight_aircraft_ranking: FlightAircraftRanking[];
  flight_departure_airport_ranking: DepartureRanking[];
  flight_destination_airport_ranking: ArrivalRanking[];
  flight_pair_ranking: FlightPairRanking[];
}

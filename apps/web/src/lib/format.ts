export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (hours === 0) {
    return `${minutes}m`;
  }
  
  return `${hours}h ${minutes}m`;
}

export function formatHours(seconds: number): string {
  const hours = Math.round((seconds / 3600) * 10) / 10;
  return `${hours}h`;
}

export function getPositionType(callsign: string): string {
  if (callsign.includes('_CTR') || callsign.includes('_FSS')) return 'Center';
  if (callsign.includes('_APP') || callsign.includes('_DEP')) return 'Approach';
  if (callsign.includes('_TWR')) return 'Tower';
  if (callsign.includes('_GND')) return 'Ground';
  if (callsign.includes('_DEL')) return 'Delivery';
  return 'Other';
}

export function getPositionColor(callsign: string): string {
  const type = getPositionType(callsign);
  switch (type) {
    case 'Center': return 'text-primary';
    case 'Approach': return 'text-accent';
    case 'Tower': return 'text-success';
    case 'Ground': return 'text-warning';
    case 'Delivery': return 'text-chart-5';
    default: return 'text-muted-foreground';
  }
}

export function getAircraftCategory(icao: string): string {
  // Wide-body jets
  if (['B77W', 'B77L', 'B787', 'B789', 'B788', 'A350', 'A359', 'A380', 'B748', 'B742', 'B744', 'MD11'].some(t => icao.includes(t))) {
    return 'Heavy';
  }
  // Narrow-body jets
  if (['B737', 'B738', 'B739', 'B38M', 'A320', 'A319', 'A321', 'A20N', 'A21N', 'B722', 'MD82', 'MD80'].some(t => icao.includes(t))) {
    return 'Medium';
  }
  // Business jets
  if (['C750', 'C560', 'C525', 'LJ35', 'LJ45', 'CL60', 'G550', 'GLF5', 'E55P', 'CRJ7', 'CRJ9', 'E190'].some(t => icao.includes(t))) {
    return 'Business';
  }
  // Props and GA
  if (['C172', 'C152', 'C208', 'PA28', 'DA40', 'DA62', 'TBM9', 'PC12', 'DC6', 'STAR'].some(t => icao.includes(t))) {
    return 'General';
  }
  // Helicopters
  if (['R66', 'H145', 'B407', 'EC35', 'AS50'].some(t => icao.includes(t))) {
    return 'Helicopter';
  }
  return 'Other';
}

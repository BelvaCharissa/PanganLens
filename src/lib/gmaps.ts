/** Tautan Google Maps: cari titik, atau rute dari satu titik ke titik lain. */
export const gmapsUrl = (name: string, level: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(level === 'kecamatan' ? `Kecamatan ${name}, Indramayu, Jawa Barat` : `${name}, Jawa Barat`)}`;

export const gmapsRute = (from: { lat: number; lon: number }, to: { lat: number; lon: number }) =>
  `https://www.google.com/maps/dir/?api=1&origin=${from.lat},${from.lon}&destination=${to.lat},${to.lon}&travelmode=driving`;

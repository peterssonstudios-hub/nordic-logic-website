/* The contiguous United States, coarse on purpose: one [longitude, latitude]
   ring traced by hand along the coasts and borders, just fine enough for a dot
   map at card size (a dot is about a degree). Used by the carrier-comparison
   card (why.ts), which draws no text: the shape is the map.
   Liam, 2026-10-03: the company works in the US, UK and Ireland; the card
   shows the US. */
export const LAND: [number, number][][] = [
  [[-124.7, 48.4], [-123.0, 49.0], [-95.2, 49.0], [-89.6, 48.0], [-84.8, 46.5], [-82.5, 45.3], [-82.4, 43.0], [-83.1, 42.0], [-82.5, 41.7],
   [-79.0, 42.8], [-79.2, 43.4], [-76.3, 44.2], [-74.7, 45.0], [-71.5, 45.0], [-70.8, 45.4], [-69.2, 47.4], [-67.8, 47.1], [-67.0, 44.8],
   [-68.6, 44.2], [-70.2, 43.6], [-70.7, 42.6], [-70.0, 41.8], [-71.4, 41.4], [-72.9, 41.2], [-74.0, 40.6], [-74.4, 39.3], [-74.9, 38.9],
   [-75.1, 38.3], [-75.9, 37.1], [-76.3, 36.9], [-75.5, 35.2], [-76.6, 34.7], [-77.9, 33.9], [-79.2, 33.2], [-80.9, 32.0], [-81.4, 30.4],
   [-80.6, 28.4], [-80.0, 26.7], [-80.4, 25.2], [-81.1, 25.1], [-81.8, 26.1], [-82.6, 27.8], [-82.7, 29.0], [-83.7, 29.9], [-85.3, 29.7],
   [-86.5, 30.4], [-88.1, 30.4], [-89.6, 30.2], [-89.4, 29.0], [-90.2, 29.1], [-91.5, 29.5], [-93.8, 29.7], [-95.0, 29.3], [-96.6, 28.3],
   [-97.4, 27.4], [-97.2, 25.9], [-99.1, 26.5], [-100.3, 28.3], [-101.4, 29.8], [-103.2, 29.0], [-104.5, 29.7], [-106.5, 31.8], [-108.2, 31.8],
   [-108.2, 31.3], [-111.1, 31.3], [-114.8, 32.5], [-117.1, 32.5], [-118.5, 34.0], [-120.6, 34.6], [-121.9, 36.6], [-122.5, 37.8], [-123.8, 39.4],
   [-124.4, 40.4], [-124.2, 42.0], [-124.0, 44.0], [-124.1, 46.2]],
];

/* A New Jersey warehouse, shipping to three destinations at different
   distances. No prices are shown, so none are kept: each route only fixes
   which carrier is cheapest there — a different one each time, which is the
   card's point. Lanes: 0 = A (bows north), 1 = B (straight), 2 = C (bows south). */
export const ORIGIN: [number, number] = [-74.4, 40.5];
export const ROUTES: { to: [number, number]; cheapest: 0 | 1 | 2 }[] = [
  { to: [-87.6, 41.9], cheapest: 2 },   // Chicago: C
  { to: [-96.8, 32.8], cheapest: 0 },   // Dallas: A
  { to: [-118.2, 34.05], cheapest: 1 }, // Los Angeles: B
];

export function onLand(lon: number, lat: number): boolean {
  let inside = false;
  for (const ring of LAND) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

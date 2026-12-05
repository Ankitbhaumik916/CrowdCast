// Stylised India outline (lon, lat). Approximate on purpose: it is only used to
// build a dot-matrix illustration, not for any analysis.
export const INDIA_OUTLINE: ReadonlyArray<readonly [number, number]> = [
  [68.2, 23.6], [69.5, 24.3], [70.1, 25.0], [70.0, 26.5], [71.0, 27.8],
  [72.5, 28.8], [73.8, 29.6], [74.5, 31.0], [74.6, 32.3], [74.3, 34.0],
  [75.5, 36.0], [77.5, 35.6], [79.0, 34.0], [78.8, 32.3], [78.7, 31.0],
  [80.2, 30.4], [81.5, 30.0], [83.5, 27.7], [86.0, 26.6], [88.1, 26.4],
  [88.9, 27.8], [92.0, 27.8], [94.5, 29.2], [96.5, 28.3], [97.3, 28.0],
  [96.8, 27.0], [95.5, 26.0], [94.5, 24.0], [93.3, 22.2], [92.5, 23.5],
  [92.3, 24.5], [91.5, 25.2], [89.8, 25.3], [89.0, 26.2], [88.5, 25.5],
  [88.2, 24.5], [89.0, 23.3], [89.0, 22.0], [88.1, 21.6], [86.9, 21.4],
  [85.0, 19.8], [84.0, 18.5], [82.3, 16.7], [80.3, 15.5], [80.2, 13.4],
  [79.8, 11.5], [79.3, 10.3], [78.2, 8.9], [77.5, 8.1], [76.5, 9.0],
  [75.3, 11.8], [74.3, 14.5], [73.4, 16.5], [72.8, 19.0], [72.7, 21.0],
  [73.0, 21.3], [72.2, 21.0], [70.0, 20.9], [69.0, 22.2], [70.2, 22.9],
  [68.5, 23.2],
];

export const MAP_BOUNDS = { minLon: 67.5, maxLon: 98, minLat: 6.5, maxLat: 37 };

export function insidePolygon(
  lon: number,
  lat: number,
  poly: ReadonlyArray<readonly [number, number]>,
): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const crosses = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}

/** Project lon/lat to a 0..100 viewBox, with y pointing down. */
export function project(lon: number, lat: number): { x: number; y: number } {
  const { minLon, maxLon, minLat, maxLat } = MAP_BOUNDS;
  return {
    x: ((lon - minLon) / (maxLon - minLon)) * 100,
    y: (1 - (lat - minLat) / (maxLat - minLat)) * 100,
  };
}

export function buildDotGrid(step = 0.55): Array<{ x: number; y: number }> {
  const { minLon, maxLon, minLat, maxLat } = MAP_BOUNDS;
  const dots: Array<{ x: number; y: number }> = [];
  for (let lat = maxLat; lat >= minLat; lat -= step) {
    for (let lon = minLon; lon <= maxLon; lon += step) {
      if (insidePolygon(lon, lat, INDIA_OUTLINE)) dots.push(project(lon, lat));
    }
  }
  return dots;
}

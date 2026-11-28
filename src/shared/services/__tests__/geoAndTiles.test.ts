import { describe, it, expect } from 'vitest';
import {
  calculateDistanceMeters,
  calculateCorridorDetourMeters,
  encodeGeohash,
  getGeohashNineGrid,
} from '../geoService';
import { hydrateStore } from '../dataTilesService';

describe('geoService & dataTilesService', () => {
  it('computes accurate Haversine distance in meters', () => {
    // 台北車站 ➔ 板橋車站約 6.8 ~ 7.5 km
    const dist = calculateDistanceMeters(25.0478, 121.517, 25.0143, 121.4638);
    expect(dist).toBeGreaterThan(6000);
    expect(dist).toBeLessThan(7600);
  });

  it('computes corridor detour meters for A -> B route', () => {
    // A=(25.00, 121.45), B=(25.02, 121.45); P=(25.01, 121.45) 正好在線段中點
    const onLine = calculateCorridorDetourMeters(25.0, 121.45, 25.02, 121.45, 25.01, 121.45);
    expect(onLine.detourMeters).toBeLessThan(5);
    expect(onLine.progressPct).toBe(50);
  });

  it('encodes Geohash 6 and builds 9-grid neighbors', () => {
    const gh = encodeGeohash(25.0085, 121.4595, 6);
    expect(gh).toHaveLength(6);
    const grid = getGeohashNineGrid(25.0085, 121.4595);
    expect(grid).toContain(gh);
    expect(grid.length).toBeGreaterThanOrEqual(4);
    expect(grid.length).toBeLessThanOrEqual(9);
  });

  it('hydrates compact tile store and strips Google Maps PUA dirty chars', () => {
    const hydrated = hydrateStore({
      id: 'gm-1234567890ab',
      n: '五燈獎\uf54a豬腳飯',
      lat: 25.0634,
      lng: 121.4973,
      a: '\uf54a正義北路38號',
      r: 4.3,
      rc: 7145,
    });
    expect(hydrated.name).toBe('五燈獎豬腳飯');
    expect(hydrated.address).toBe('正義北路38號');
    expect(hydrated.menuItems).toEqual([]);
    expect(hydrated.isBlacklisted).toBe(false);
  });
});

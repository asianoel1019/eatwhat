import { describe, it, expect } from 'vitest';
import { COFFEE_ISLANDS, COFFEE_HOPPING_ROUTES } from '../data/coffeeHoppingData';
import { NIGHTLIFE_ISLANDS, NIGHTLIFE_ROUTES } from '../data/nightlifeHoppingData';
import { DATE_REGIONS, DATE_ROUTES, DATE_ICE_BREAKERS } from '../data/dateHoppingData';
import { CITY_WALK_REGIONS, CITY_WALK_ROUTES } from '../data/cityWalkRoutes';

describe('4 Themed Islands complete migration integrity', () => {
  it('migrates Coffee Island (6 islands & 50 routes)', () => {
    expect(Object.keys(COFFEE_ISLANDS).length).toBeGreaterThanOrEqual(6);
    expect(COFFEE_HOPPING_ROUTES.length).toBeGreaterThanOrEqual(50);
  });

  it('migrates Nightlife Island (5 zones & 50 routes)', () => {
    expect(Object.keys(NIGHTLIFE_ISLANDS).length).toBeGreaterThanOrEqual(5);
    expect(NIGHTLIFE_ROUTES.length).toBeGreaterThanOrEqual(50);
  });

  it('migrates Date Rescue Island (5 bays, routes & 40 ice breakers)', () => {
    expect(Object.keys(DATE_REGIONS).length).toBeGreaterThanOrEqual(5);
    expect(DATE_ROUTES.length).toBeGreaterThanOrEqual(20);
    expect(DATE_ICE_BREAKERS.length).toBe(40);
  });

  it('migrates CityWalk Island (5 Taiwan regions & walking routes)', () => {
    expect(CITY_WALK_REGIONS.length).toBeGreaterThanOrEqual(5);
    expect(CITY_WALK_ROUTES.length).toBeGreaterThanOrEqual(10);
  });
});

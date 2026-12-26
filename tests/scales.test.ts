import { expect, it } from 'vitest';
import { aqiBand, heatBand, heatLevel, pollutantBand, popColor, rainColor, uvBand, uvLevelOf } from '../src/lib/scales';

it('puts AQI limits in the lower band', () => {
  expect([0, 50, 51, 100, 101, 150, 151, 200, 201, 300, 301].map(aqiBand).join(' ')).toBe('b1 b1 b2 b2 b3 b3 b4 b4 b5 b5 b6');
});
it('uses each pollutant’s own limits', () => {
  expect([pollutantBand('pm25', 9), pollutantBand('pm25', 9.1), pollutantBand('pm10', 54), pollutantBand('o3', 107), pollutantBand('no2', 2350)]).toEqual(['b1', 'b2', 'b1', 'b2', 'b6']);
});
it('follows the WHO UV classes', () => {
  expect([2, 3, 6, 8, 11].map(uvLevelOf)).toEqual(['low', 'moderate', 'high', 'veryHigh', 'extreme']);
  expect(uvBand(11)).toBe('b5');
});
it('follows the ministry’s heat classes', () => {
  expect([20.9, 21, 24.9, 25, 27.9, 28, 30.9, 31].map(heatLevel)).toEqual(['safe', 'caution', 'caution', 'warning', 'warning', 'severe', 'severe', 'danger']);
  expect(heatBand(31)).toBe('b6');
});
it('darkens with rain and chance of rain', () => {
  const steps = ['var(--grid)', 'var(--seq-100)', 'var(--seq-250)', 'var(--seq-400)', 'var(--seq-550)'];
  expect([0, 0.5, 1, 5, 10].map(rainColor)).toEqual(steps);
  expect([9, 10, 30, 60, 80].map(popColor)).toEqual(steps);
});

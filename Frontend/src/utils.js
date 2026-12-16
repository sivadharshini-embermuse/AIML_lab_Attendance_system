import { describe, it, expect } from 'vitest';
import { calculateAttendance } from './utils';

describe('calculateAttendance', () => {
  it('returns 100 when all present', () => {
    expect(calculateAttendance(10, 10)).toBe(100);
  });

  it('returns 50 for half', () => {
    expect(calculateAttendance(5, 10)).toBe(50);
  });

  it('returns 0 when total is 0', () => {
    expect(calculateAttendance(0, 0)).toBe(0);
  });
});
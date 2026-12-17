import { describe, it, expect } from 'vitest';
import {
  calculateAttendance,
  formatDisplayIST,
  formatDurationHMS,
  getISTDateAndTimestamp,
  normalizeAndDeduplicateStudents,
  parseDurationHMS,
  parseISTTimestamp,
} from './utils';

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

describe('IST date and duration helpers', () => {
  it('formats IST date and naive timestamp across UTC midnight boundary', () => {
    // 2026-12-16T19:30:00Z is 2026-12-17 01:00:00 IST
    const utcDate = new Date('2026-12-16T19:30:00.000Z');
    expect(getISTDateAndTimestamp(utcDate)).toEqual({
      dateStr: '2026-12-17',
      timestampStr: '2026-12-17T01:00:00',
    });
  });

  it('parses naive Supabase timestamps as IST', () => {
    const parsed = parseISTTimestamp('2026-09-29T14:11:19.94449');
    expect(parsed).not.toBeNull();
    expect(parsed.toISOString()).toBe('2026-09-29T08:41:19.944Z');
  });

  it('formats and parses HH:MM:SS durations safely', () => {
    expect(formatDurationHMS(3661000)).toBe('01:01:01');
    expect(formatDurationHMS(-5000)).toBe('00:00:00');
    expect(formatDurationHMS(90000000, { capAt24h: true })).toBe('23:59:59');
    expect(parseDurationHMS('01:01:01')).toBe(3661000);
    expect(parseDurationHMS('invalid')).toBeNull();
  });

  it('formats display IST string for valid timestamps', () => {
    expect(formatDisplayIST('2026-09-29T14:11:19')).toContain('2026');
    expect(formatDisplayIST(null)).toBe('');
  });
});

describe('normalizeAndDeduplicateStudents', () => {
  it('filters blank rows and deduplicates by reg_no across header variants', () => {
    const result = normalizeAndDeduplicateStudents([
      { reg_no: ' 123 ', student_name: 'Alice' },
      { reg_no: '', student_name: 'Empty Reg' },
      { RegisterNumber: '124', Name: 'Bob' },
      { 'S.No': 1, 'Register Number': '125', 'Student Name': 'Charlie' },
      { reg_no: '123', student_name: 'Alice Updated' },
      ['126', 'David'],
      {},
    ]);

    expect(result).toEqual([
      { reg_no: '123', student_name: 'Alice Updated' },
      { reg_no: '124', student_name: 'Bob' },
      { reg_no: '125', student_name: 'Charlie' },
      { reg_no: '126', student_name: 'David' },
    ]);
  });
});

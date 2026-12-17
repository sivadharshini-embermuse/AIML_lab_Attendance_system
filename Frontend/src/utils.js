export function calculateAttendance(present, total) {
  if (!total || total <= 0) return 0;
  return Math.round((present / total) * 100);
}

/**
 * Return current date (YYYY-MM-DD) and naive timestamp (YYYY-MM-DDTHH:mm:ss) in IST.
 * Matches Supabase `date` and `timestamp without time zone` columns regardless of client timezone.
 */
export function getISTDateAndTimestamp(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const hour = map.hour === '24' ? '00' : map.hour;
  const dateStr = `${map.year}-${map.month}-${map.day}`;
  const timestampStr = `${dateStr}T${hour}:${map.minute}:${map.second}`;
  return { dateStr, timestampStr };
}

/**
 * Parse a timestamp string from Supabase (naive timestamps treated as IST +05:30).
 */
export function parseISTTimestamp(value) {
  if (!value) return null;
  if (value instanceof Date) return value;

  const str = String(value).trim();
  const normalized = str.includes('T') ? str : str.replace(' ', 'T');
  const hasTz = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized);
  const parsed = new Date(hasTz ? normalized : `${normalized}+05:30`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Format milliseconds into HH:MM:SS. When capAt24h is true, clamps at 23:59:59 for Postgres `time`.
 */
export function formatDurationHMS(diffMs, { capAt24h = false } = {}) {
  const safeMs = Math.max(0, Number(diffMs) || 0);
  let totalSeconds = Math.floor(safeMs / 1000);
  if (capAt24h && totalSeconds >= 86400) {
    totalSeconds = 86399;
  }
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
}

/**
 * Parse an HH:MM:SS string into milliseconds, returning null if invalid.
 */
export function parseDurationHMS(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const match = timeStr.trim().match(/^(\d+):(\d{1,2}):(\d{1,2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = Number(match[3]);
  return (hours * 3600 + minutes * 60 + seconds) * 1000;
}

/**
 * Format an entry timestamp cleanly in IST for Excel export / display.
 */
export function formatDisplayIST(value) {
  const parsed = parseISTTimestamp(value);
  if (!parsed) return '';
  return parsed.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
}

const REG_NO_KEYS = new Set([
  'regno',
  'registernumber',
  'registerno',
  'rollno',
  'rollnumber',
]);

const NAME_KEYS = new Set(['studentname', 'name', 'fullname']);

function normalizeHeaderKey(key) {
  return String(key).toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Normalize and deduplicate uploaded Excel/CSV student rows by reg_no.
 */
export function normalizeAndDeduplicateStudents(rows) {
  const byRegNo = new Map();
  for (const row of rows || []) {
    if (!row || typeof row !== 'object') continue;

    let rawReg;
    let rawName;

    if (Array.isArray(row)) {
      [rawReg, rawName] = row;
    } else {
      const entries = Object.entries(row);
      for (const [key, val] of entries) {
        const norm = normalizeHeaderKey(key);
        if (rawReg === undefined && REG_NO_KEYS.has(norm)) rawReg = val;
        if (rawName === undefined && NAME_KEYS.has(norm)) rawName = val;
      }
      if (rawReg === undefined) rawReg = entries[0]?.[1];
      if (rawName === undefined) rawName = entries[1]?.[1];
    }

    if (rawReg == null || rawName == null) continue;

    const reg_no = String(rawReg).trim();
    const student_name = String(rawName).trim();
    if (!reg_no || !student_name) continue;

    byRegNo.set(reg_no, { reg_no, student_name });
  }
  return Array.from(byRegNo.values());
}

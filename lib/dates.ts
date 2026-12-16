// Readers for the English date strings. The site counts job lengths and
// sorts the learning path from them; lib/profile.ts refuses content whose
// dates do not match, so a broken date can never be saved.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * A job: "Mon YYYY - Mon YYYY". Months are counted like a CV, both ends
 * included, so "Jan 2020 - Feb 2020" is 2 months. Null when the form is wrong
 * or the end comes before the start.
 */
export function parseJobDates(dates: string): { year: number; months: number } | null {
  const m = /^([A-Z][a-z]{2}) (\d{4}) - ([A-Z][a-z]{2}) (\d{4})$/.exec(dates);
  const start = m ? MONTHS.indexOf(m[1]) : -1;
  const end = m ? MONTHS.indexOf(m[3]) : -1;
  if (!m || start < 0 || end < 0) return null;
  const months = (Number(m[4]) - Number(m[2])) * 12 + end - start + 1;
  return months < 1 ? null : { year: Number(m[2]), months };
}

/** A certification: "Mon - Mon YYYY" or "Mon YYYY - Mon YYYY". Start year and month (0-11). */
export function parseCertDates(dates: string): { year: number; month: number } | null {
  const m = /^([A-Z][a-z]{2})(?: (\d{4}))? - ([A-Z][a-z]{2}) (\d{4})$/.exec(dates);
  if (!m || MONTHS.indexOf(m[1]) < 0 || MONTHS.indexOf(m[3]) < 0) return null;
  return { year: Number(m[2] ?? m[4]), month: MONTHS.indexOf(m[1]) };
}

/** A club: "YYYY - YYYY". Start year only. */
export function parseClubDates(dates: string): { year: number } | null {
  const m = /^(\d{4}) - (\d{4})$/.exec(dates);
  return m ? { year: Number(m[1]) } : null;
}

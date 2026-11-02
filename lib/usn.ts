/**
 * SIT Tumakuru USN patterns (kept flexible):
 * 1SI16IS012, 1SI22CV040, 4SI26CS200
 *
 * [1|4] + SI + 2-digit year + 2-letter branch + 3-digit roll
 */
const USN_PATTERN = /^[14]SI\d{2}[A-Z]{2,4}\d{2,4}$/i;

export function normalizeUsn(value: string) {
  return value.replace(/[\s-]/g, "").toUpperCase();
}

export function validateUsn(value: string): { ok: true; usn: string } | { ok: false; error: string } {
  const usn = normalizeUsn(value);

  if (!usn) {
    return { ok: false, error: "USN is required." };
  }

  if (usn.length < 8 || usn.length > 13) {
    return {
      ok: false,
      error: "USN should be around 10 characters (example: 1SI22CS012 or 1SI23AIML040).",
    };
  }

  if (!usn.startsWith("1SI") && !usn.startsWith("4SI")) {
    return {
      ok: false,
      error: "SIT USN must start with 1SI or 4SI (case insensitive).",
    };
  }

  if (!USN_PATTERN.test(usn)) {
    return {
      ok: false,
      error:
        "Invalid USN format. Expected 1SI/4SI + year (22) + branch (CS/IS/CV/AIML…) + roll (012). Example: 1SI22ME059.",
    };
  }

  return { ok: true, usn };
}

export function parseUsn(value: string) {
  const usn = normalizeUsn(value);
  const match = usn.match(/^([14]SI)(\d{2})([A-Z]{2,4})(\d{2,4})$/i);
  if (!match) return null;
  return {
    campus: match[1].toUpperCase(),
    year: match[2],
    branch: match[3].toUpperCase(),
    roll: match[4],
  };
}

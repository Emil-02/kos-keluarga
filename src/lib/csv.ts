/** Escape satu sel CSV (pemisah koma) dan cegah formula injection di Excel/Sheets. */
export function csvCell(value: string | number | null | undefined) {
  const s = String(value ?? "");
  // Cegah formula injection di Excel/Sheets. Angka asli (mis. laba bersih negatif)
  // bukan formula, jadi tidak diberi awalan kutip.
  const safe = typeof value !== "number" && /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

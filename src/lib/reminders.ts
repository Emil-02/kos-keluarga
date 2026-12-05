/** Hari (relatif jatuh tempo) kapan pengingat dikirim. Negatif = sudah terlambat. */
const REMINDER_DAYS = new Set([3, 1, 0]);
const OVERDUE_EVERY_DAYS = 3;
const OVERDUE_MAX_DAYS = 30;

/**
 * Jenis notifikasi pengingat untuk tagihan dengan sisa `daysLeft` hari sebelum jatuh tempo
 * (negatif = terlambat), atau `null` bila hari ini tidak perlu dikirim pengingat.
 */
export function reminderKind(daysLeft: number): string | null {
  const shouldRemind =
    REMINDER_DAYS.has(daysLeft) ||
    (daysLeft < 0 && -daysLeft <= OVERDUE_MAX_DAYS && -daysLeft % OVERDUE_EVERY_DAYS === 0);
  if (!shouldRemind) return null;
  return daysLeft >= 0 ? `pengingat_h-${daysLeft}` : `terlambat_${-daysLeft}`;
}

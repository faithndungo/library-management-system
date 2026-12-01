const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Calculates the overdue fine amount for a returned book.
 * Returns 0 when the book is returned on or before the due date.
 */
export function calculateFine(
  dueDate: Date | string,
  returnDate: Date | string,
  ratePerDay = 1.0,
): number {
  const due = new Date(dueDate);
  const returned = new Date(returnDate);

  if (Number.isNaN(due.getTime()) || Number.isNaN(returned.getTime())) {
    throw new Error('Invalid date provided to calculateFine');
  }

  if (ratePerDay < 0) {
    throw new Error('ratePerDay must be non-negative');
  }

  const dueUtcMidnight = Date.UTC(
    due.getUTCFullYear(),
    due.getUTCMonth(),
    due.getUTCDate(),
  );
  const returnUtcMidnight = Date.UTC(
    returned.getUTCFullYear(),
    returned.getUTCMonth(),
    returned.getUTCDate(),
  );

  const overdueDays = Math.floor(
    (returnUtcMidnight - dueUtcMidnight) / MS_PER_DAY,
  );

  if (overdueDays <= 0) {
    return 0;
  }

  return Number((overdueDays * ratePerDay).toFixed(2));
}

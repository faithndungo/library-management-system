import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when a book is returned on the due date (on-time return)', () => {
    const dueDate = new Date('2026-12-10T00:00:00.000Z');
    const returnDate = new Date('2026-12-10T18:30:00.000Z');

    expect(calculateFine(dueDate, returnDate, 1.5)).toBe(0);
  });

  it('returns 0 when a book is returned before the due date (early return)', () => {
    const dueDate = new Date('2026-12-15T00:00:00.000Z');
    const returnDate = new Date('2026-12-12T00:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 2.0)).toBe(0);
  });

  it('calculates the overdue fine accurately for a late return', () => {
    const dueDate = new Date('2026-12-01T00:00:00.000Z');
    const returnDate = new Date('2026-12-05T00:00:00.000Z');

    // 4 days late * $1.50/day = $6.00
    expect(calculateFine(dueDate, returnDate, 1.5)).toBe(6);
  });

  it('uses default rate of 1.0 per day when ratePerDay is omitted', () => {
    expect(calculateFine('2026-12-01', '2026-12-04')).toBe(3);
  });

  it('throws an error when given an invalid date or negative rate', () => {
    expect(() => calculateFine('invalid-date', '2026-12-04', 1)).toThrow(
      'Invalid date provided to calculateFine',
    );
    expect(() => calculateFine('2026-12-01', '2026-12-04', -1)).toThrow(
      'ratePerDay must be non-negative',
    );
  });
});

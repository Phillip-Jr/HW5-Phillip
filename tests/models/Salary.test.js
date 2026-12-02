import { describe, it, expect, beforeEach } from 'vitest';
import { Salary } from '../../src/models/Salary.js';

describe('Salary', () => {
  let salary;

  beforeEach(() => {
    salary = new Salary({ amount: 1500.50, date: '2026-11-10' });
  });

  it('stores the amount and pay date', () => {
    expect(salary.amount).toBe(1500.50);
    expect(salary.date).toBe('2026-11-10');
  });

  it('rounds the amount to 2 decimal places', () => {
    expect(new Salary({ amount: 10.5555, date: '2026-11-10' }).amount).toBe(10.56);
    expect(new Salary({ amount: 10.554, date: '2026-11-10' }).amount).toBe(10.55);
  });

  it('stores an id when provided', () => {
    const entry = new Salary({ id: 'salary-1', amount: 1500, date: '2026-11-10' });

    expect(entry.id).toBe('salary-1');
  });

  describe('validate()', () => {
    it('returns no errors for a valid salary', () => {
      expect(salary.validate()).toEqual([]);
    });

    it('rejects an amount of zero', () => {
      salary.amount = 0;

      expect(salary.validate()).toEqual(['amount must be a number greater than 0']);
    });

    it('rejects a negative amount', () => {
      salary.amount = -5;

      expect(salary.validate()).toEqual(['amount must be a number greater than 0']);
    });

    it('rejects a pay date in the wrong format', () => {
      salary.date = '2026/11/10';

      expect(salary.validate()).toEqual(['date must be a valid date in the format YYYY-MM-DD']);
    });

    it('rejects a pay date that does not exist', () => {
      salary.date = '2026-02-30';

      expect(salary.validate()).toEqual(['date must be a valid date in the format YYYY-MM-DD']);
    });

    it('rejects an amount given as text', () => {
      salary.amount = '1500';

      expect(salary.validate()).toEqual(['amount must be a number greater than 0']);
    });

    it('rejects an amount that rounds to zero', () => {
      const tiny = new Salary({ amount: 0.001, date: '2026-11-10' });

      expect(tiny.validate()).toEqual(['amount must be a number greater than 0']);
    });

    it('reports every invalid field', () => {
      salary.amount = -1;
      salary.date = 'tomorrow';

      expect(salary.validate()).toEqual([
        'amount must be a number greater than 0',
        'date must be a valid date in the format YYYY-MM-DD',
      ]);
    });
  });
});
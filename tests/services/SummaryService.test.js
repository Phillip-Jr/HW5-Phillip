import { describe, it, expect } from 'vitest';
import { SummaryService } from '../../src/services/SummaryService.js';
import { Expense } from '../../src/models/Expense.js';
import { Salary } from '../../src/models/Salary.js';

/** Creates a fake ledger that returns the supplied entries. */
function fakeLedger(entries = []) {
  return {
    findAll() {
      return entries;
    },
  };
}

describe('SummaryService', () => {
  const expenses = fakeLedger([
    new Expense({ description: 'Rent', amount: 1200, category: 'basic', date: '2026-11-01' }),
    new Expense({ description: 'Groceries', amount: 100, category: 'basic', date: '2026-11-10' }),
    new Expense({ description: 'Movie', amount: 15, category: 'extra', date: '2026-11-05' }),
    new Expense({ description: 'Game', amount: 45, category: 'extra', date: '2026-11-15' }),
  ]);

  const salaries = fakeLedger([
    new Salary({ amount: 3000, date: '2026-11-01' }),
    new Salary({ amount: 500, date: '2026-11-15' }),
    new Salary({ amount: 1000, date: '2026-12-01' }),
  ]);

  describe('getSummary()', () => {
    it('returns all zeros when there are no expenses or salaries', () => {
      const summary = new SummaryService(fakeLedger(), fakeLedger()).getSummary();

      expect(summary).toEqual({ salary: 0, basic: 0, extra: 0, total: 0, savings: 0 });
    });

    it('adds up all salaries', () => {
      const summary = new SummaryService(expenses, salaries).getSummary();

      expect(summary.salary).toBe(4500);
    });

    it('adds up basic and extra expenses separately', () => {
      const summary = new SummaryService(expenses, salaries).getSummary();

      expect(summary.basic).toBe(1300);
      expect(summary.extra).toBe(60);
    });

    it('calculates the total of all expenses', () => {
      const summary = new SummaryService(expenses, salaries).getSummary();

      expect(summary.total).toBe(1360);
    });

    it('calculates savings as total salary minus total expenses', () => {
      const summary = new SummaryService(expenses, salaries).getSummary();

      expect(summary.savings).toBe(3140);
    });

    it('returns negative savings when expenses are higher than salary', () => {
      const lowSalaries = fakeLedger([
        new Salary({ amount: 500, date: '2026-11-01' }),
      ]);
      const summary = new SummaryService(expenses, lowSalaries).getSummary();

      expect(summary.savings).toBe(-860);
    });

    it('rounds totals to 2 decimal places', () => {
      const decimalExpenses = fakeLedger([
        new Expense({ description: 'Basic 1', amount: 0.1, category: 'basic', date: '2026-11-01' }),
        new Expense({ description: 'Basic 2', amount: 0.2, category: 'basic', date: '2026-11-01' }),
        new Expense({ description: 'Extra 1', amount: 0.1, category: 'extra', date: '2026-11-01' }),
        new Expense({ description: 'Extra 2', amount: 0.2, category: 'extra', date: '2026-11-01' }),
      ]);
      const decimalSalaries = fakeLedger([
        new Salary({ amount: 0.1, date: '2026-11-01' }),
        new Salary({ amount: 0.2, date: '2026-11-01' }),
      ]);
      const summary = new SummaryService(decimalExpenses, decimalSalaries).getSummary();

      expect(summary).toEqual({ salary: 0.3, basic: 0.3, extra: 0.3, total: 0.6, savings: -0.3 });
    });

    it('returns zero expense totals when there are no expenses', () => {
      const summary = new SummaryService(fakeLedger(), salaries).getSummary();

      expect(summary).toEqual({ salary: 4500, basic: 0, extra: 0, total: 0, savings: 4500 });
    });

    it('returns zero total salary when there are no salaries', () => {
      const summary = new SummaryService(expenses, fakeLedger()).getSummary();

      expect(summary).toEqual({ salary: 0, basic: 1300, extra: 60, total: 1360, savings: -1360 });
    });

    it('recalculates the summary when entries change', () => {
      const salaryEntries = [];
      const expenseEntries = [];
      const service = new SummaryService(fakeLedger(expenseEntries), fakeLedger(salaryEntries));

      expect(service.getSummary().savings).toBe(0);

      salaryEntries.push(new Salary({ amount: 1000, date: '2026-11-01' }));
      expenseEntries.push(new Expense({ description: 'Rent', amount: 400, category: 'basic', date: '2026-11-01' }));
      expect(service.getSummary().savings).toBe(600);

      expenseEntries[0].amount = 500;
      expect(service.getSummary().savings).toBe(500);

      expenseEntries.pop();
      expect(service.getSummary().savings).toBe(1000);
    });
  });
});
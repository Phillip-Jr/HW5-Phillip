import { Category } from '../models/Category.js';

/**
 * Calculates totals across all expenses and salaries.
 */
export class SummaryService {
  /**
   * @param {import('../repositories/Ledger.js').Ledger} expenses - Ledger of expenses.
   * @param {import('../repositories/Ledger.js').Ledger} salaries - Ledger of salaries.
   */
  constructor(expenses, salaries) {
    this.expenses = expenses;
    this.salaries = salaries;
  }

  /**
   * Returns the summary totals, each rounded to 2 decimal places.
   *
   * @returns {{ salary: number, basic: number, extra: number, total: number, savings: number }}
   */
  getSummary() {
    let salary = 0;
    let basic = 0;
    let extra = 0;
    let total = 0;

    // Add up the amounts of all salaries.
    for (const entry of this.salaries.findAll()) {
      salary += Math.round(entry.amount * 100);
    }

    // Add up expenses by category and overall total.
    for (const expense of this.expenses.findAll()) {
      const amount = Math.round(expense.amount * 100);

      if (expense.category === Category.BASIC) {
        basic += amount;
      } else if (expense.category === Category.EXTRA) {
        extra += amount;
      }

      total += amount;
    }

    // Calculate savings.
    const savings = salary - total;

    // Convert cents back into monetary amounts.
    return {
      salary: salary / 100,
      basic: basic / 100,
      extra: extra / 100,
      total: total / 100,
      savings: savings / 100,
    };
  }
}
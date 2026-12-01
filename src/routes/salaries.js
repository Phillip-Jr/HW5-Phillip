import { Router } from 'express';
import { Salary } from '../models/Salary.js';

/**
 * Creates the routes for /api/salaries.
 * Each salary is { id, date, amount }.
 *
 * @param {import('../repositories/Ledger.js').Ledger} ledger - Ledger that stores salaries.
 * @returns {Router}
 */
export function salaryRoutes(ledger) {
  const router = Router();

  // S2: View all salaries.
  router.get('/', (req, res) => {
    res.json(ledger.findAll());
  });

  // View a salary with the given id.
  router.get('/:id', (req, res) => {
    const salary = ledger.findById(req.params.id);
    if (!salary) {
      return res.status(404).json({ error: 'Salary not found' });
    }
    res.json(salary);
  });

  // S1: Add a salary.
  router.post('/', (req, res) => {
    const salary = ledger.add(toSalary(req.body));
    res.status(201).json(salary);
  });

  // S3: Edit a salary.
  router.put('/:id', (req, res) => {
    const salary = ledger.update(req.params.id, toSalary(req.body));
    if (!salary) {
      return res.status(404).json({ error: 'Salary not found' });
    }
    res.json(salary);
  });

  // S4: Delete a salary.
  router.delete('/:id', (req, res) => {
    if (!ledger.delete(req.params.id)) {
      return res.status(404).json({ error: 'Salary not found' });
    }
    res.status(204).end();
  });

  return router;
}

/**
 * Builds a Salary from a request body.
 *
 * @param {object} body
 * @returns {Salary}
 */
function toSalary(body = {}) {
  return new Salary({
    amount: Number(body.amount),
    date: body.date,
  });
}
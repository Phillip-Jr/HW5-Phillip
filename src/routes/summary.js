import { Router } from 'express';

/**
 * Creates the route for /api/summary.
 *
 * @param {import('../services/SummaryService.js').SummaryService} summaryService
 * @returns {Router}
 */
export function summaryRoutes(summaryService) {
  const router = Router();

  // Respond with the calculated summary totals.
  router.get('/', (req, res) => {
    res.json(summaryService.getSummary());
  });

  return router;
}
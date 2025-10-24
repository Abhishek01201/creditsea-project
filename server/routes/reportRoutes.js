/*
 * Import dependencies: Express router and the Report model.
 */
import express from 'express';
import Report from '../models/Report.js';

const router = express.Router();

/*
 * Define the GET endpoint at '/api/reports/:id'.
 * It finds a report in the database by its MongoDB '_id'.
 */
router.get('/:id', async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    
    if (!report) {
      return res.status(404).send('Report not found.');
    }
    
    res.json(report);
    
  } catch (error) {
    console.error('Error fetching report:', error);
    res.status(500).send('Server error while fetching report.');
  }
});

/*
 * Export the router to be used in server.js.
 */
export default router;
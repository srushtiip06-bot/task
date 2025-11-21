const express = require('express');
const {
  getAllSiteAggregates,
  addOrUpdateAggregate,
  updateAggregate,
  deleteAggregate
} = require('../service/aggregate');

const router = express.Router();

// Get all aggregates for a site
router.get('/aggregates/:siteId', async (req, res) => {
  const { siteId } = req.params;
  try {
    const snapshot = await getAllSiteAggregates(siteId);
    const data = snapshot.val() || {};
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add or update an aggregate
router.post('/aggregates/add', (req, res) => {
  const { siteId, aggregateName, bags, used } = req.body;
  addOrUpdateAggregate(siteId, aggregateName, bags, used)
    .then(() => res.json({ success: true }))
    .catch((err) => res.status(500).json({ error: err.message }));
});

// Update an aggregate
router.post('/aggregates/update', (req, res) => {
  const { siteId, aggregateName, updates } = req.body;
  updateAggregate(siteId, aggregateName, updates)
    .then(() => res.json({ success: true }))
    .catch((err) => res.status(500).json({ error: err.message }));
});

// Delete an aggregate
router.delete('/aggregates/:siteId/:name', (req, res) => {
  const { siteId, name } = req.params;
  deleteAggregate(siteId, name)
    .then(() => res.json({ success: true }))
    .catch((err) => res.status(500).json({ error: err.message }));
});

// Transfer aggregate bags between sites
router.post('/aggregates/transfer', async (req, res) => {
  const { sourceSiteId, targetSiteId, aggregateName, quantity } = req.body;
  try {
    const result = await require('../service/aggregate').transferAggregate(sourceSiteId, targetSiteId, aggregateName, quantity);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router; 
const router = require('express').Router();
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const hubCache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

router.get('/', async (req, res, next) => {
  try {
    const cached = hubCache.get('hubs:all');
    if (cached) { res.set('X-Cache', 'HIT'); return res.json({ success: true, hubs: cached }); }
    const hubs = await Hub.find().sort({ city: 1 });
    hubCache.set('hubs:all', hubs);
    res.set('X-Cache', 'MISS');
    res.json({ success: true, hubs });
  } catch (error) { next(error); }
});

router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    hub.isOperational = !hub.isOperational;
    await hub.save();
    hubCache.del('hubs:all');
    res.json({ success: true, hub });
  } catch (error) { next(error); }
});
module.exports = router;

const router = require('express').Router();
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.body.originHubId);
    if (!hub || !hub.isOperational) return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
    const weightKg = Number(req.body.weightKg);
    const multiplier = req.body.serviceType === 'express' ? 1.5 : 1;
    const charge = Math.round((50 + 20 * weightKg) * multiplier);
    const trackingId = `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
    const parcel = await Parcel.create({ trackingId, customerId: req.user.id, originHubId: hub._id,
      destinationCity: req.body.destinationCity, weightKg, serviceType: req.body.serviceType || 'standard', charge });
    const customer = await Customer.findById(req.user.id).select('email');
    parcelEvents.emit('parcel-booked', { trackingId, destinationCity: parcel.destinationCity, email: customer.email });
    res.status(201).json({ success: true, parcel });
  } catch (error) { next(error); }
});

router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id }).populate('originHubId', 'name city').sort({ createdAt: -1 });
    res.json({ success: true, parcels });
  } catch (error) { next(error); }
});

router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (String(parcel.customerId) !== req.user.id) return res.status(403).json({ success: false, message: 'You do not own this parcel' });
    if (parcel.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    parcel.status = 'cancelled'; await parcel.save();
    res.json({ success: true, parcel });
  } catch (error) { next(error); }
});

router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    const current = FLOW.indexOf(parcel.status);
    const nextStatus = FLOW[current + 1];
    if (!nextStatus || (req.body.status && req.body.status !== nextStatus)) {
      return res.status(400).json({ success: false, message: 'Status must advance exactly one step' });
    }
    parcel.status = nextStatus; await parcel.save();
    res.json({ success: true, parcel });
  } catch (error) { next(error); }
});
module.exports = router;

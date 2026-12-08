module.exports = function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body;
  if (!originHubId || typeof destinationCity !== 'string' || !destinationCity.trim() ||
      typeof weightKg !== 'number' || !['standard', 'express'].includes(serviceType || 'standard')) {
    return res.status(400).json({ success: false, message: 'originHubId, destinationCity, numeric weightKg and valid serviceType are required' });
  }
  if (weightKg < 0.1 || weightKg > 30) {
    return res.status(400).json({ success: false, message: 'weightKg must be between 0.1 and 30' });
  }
  next();
};

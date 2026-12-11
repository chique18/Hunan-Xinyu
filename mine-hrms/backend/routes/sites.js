const router = require('express').Router();
const Site = require('../models/Site');
const { authenticate, allowRoles } = require('../middleware/auth');
router.use(authenticate);
router.get('/', async (req, res, next) => {
  try { res.json(await Site.find({ ...(req.query.active !== 'all' ? { active: true } : {}) }).sort({ name: 1 }).populate('supervisor','name')); }
  catch (error) { next(error); }
});
router.post('/', allowRoles('System Administrator','HR Manager'), async (req, res, next) => {
  try { res.status(201).json(await Site.create(req.body)); } catch (error) { next(error); }
});
router.put('/:id', allowRoles('System Administrator','HR Manager'), async (req, res, next) => {
  try {
    const site = await Site.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!site) return res.status(404).json({ message: 'Site not found' });
    res.json(site);
  } catch (error) { next(error); }
});
module.exports = router;

const router = require('express').Router();
const Shift = require('../models/Shift');
const { authenticate, allowRoles } = require('../middleware/auth');
router.use(authenticate);
router.get('/', async (req, res, next) => {
  try {
    const filter = { ...(req.query.department ? { department: req.query.department } : {}) };
    if (req.query.active !== 'all') filter.active = true;
    res.json(await Shift.find(filter).populate('department','name').sort({ name: 1 }));
  } catch (error) { next(error); }
});
router.post('/', allowRoles('System Administrator','HR Manager'), async (req, res, next) => {
  try { res.status(201).json(await Shift.create(req.body)); } catch (error) { next(error); }
});
router.put('/:id', allowRoles('System Administrator','HR Manager'), async (req, res, next) => {
  try {
    const shift = await Shift.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!shift) return res.status(404).json({ message: 'Shift not found' });
    res.json(shift);
  } catch (error) { next(error); }
});
module.exports = router;

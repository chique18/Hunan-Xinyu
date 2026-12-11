const router = require('express').Router();
const Department = require('../models/Department');
const { authenticate, allowRoles } = require('../middleware/auth');
const audit = require('../utils/audit');
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const departments = await Department.find({ ...(req.query.active !== 'all' ? { active: true } : {}) }).sort({ name: 1 });
    res.json(departments);
  } catch (error) { next(error); }
});
router.post('/', allowRoles('System Administrator','HR Manager'), async (req, res, next) => {
  try {
    const department = await Department.create(req.body);
    await audit(req,'create','Department',department._id,null,department.toObject());
    res.status(201).json(department);
  } catch (error) { next(error); }
});
router.put('/:id', allowRoles('System Administrator','HR Manager'), async (req, res, next) => {
  try {
    const previous = await Department.findById(req.params.id);
    if (!previous) return res.status(404).json({ message: 'Department not found' });
    Object.assign(previous, req.body);
    await previous.save();
    await audit(req,'update','Department',previous._id,previous.toObject(),previous.toObject());
    res.json(previous);
  } catch (error) { next(error); }
});
module.exports = router;

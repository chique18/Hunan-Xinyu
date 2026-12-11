const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { authenticate, allowRoles } = require('../middleware/auth');
const audit = require('../utils/audit');
router.use(authenticate, allowRoles('System Administrator'));

router.get('/', async (req, res, next) => {
  try { res.json(await User.find().populate('department','name').sort({ name: 1 }).select('-passwordHash')); }
  catch (error) { next(error); }
});
router.post('/', async (req, res, next) => {
  try {
    const passwordHash = await bcrypt.hash(req.body.password, 12);
    const user = await User.create({ name:req.body.name, email:req.body.email, role:req.body.role, department:req.body.department, employee:req.body.employee, permissions:req.body.permissions || [], passwordHash });
    await audit(req,'create','User',user._id,null,{ name:user.name,email:user.email,role:user.role });
    res.status(201).json({ id:user._id,name:user.name,email:user.email,role:user.role,department:user.department });
  } catch (error) { next(error); }
});
router.put('/:id', async (req, res, next) => {
  try {
    const previous = await User.findById(req.params.id);
    if (!previous) return res.status(404).json({ message: 'User not found' });
    const oldValues = previous.toObject();
    for (const field of ['name','email','role','department','employee','permissions','active']) {
      if (req.body[field] !== undefined) previous[field] = req.body[field];
    }
    if (req.body.password) previous.passwordHash = await bcrypt.hash(req.body.password,12);
    await previous.save();
    await audit(req,'update','User',previous._id,oldValues,previous.toObject());
    res.json({ id:previous._id,name:previous.name,email:previous.email,role:previous.role,active:previous.active });
  } catch (error) { next(error); }
});
module.exports = router;

const router = require('express').Router();
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Roster = require('../models/Roster');
const Leave = require('../models/Leave');
const { authenticate, allowRoles } = require('../middleware/auth');
router.use(authenticate);

router.get('/employees', allowRoles('System Administrator','HR Manager','HR Officer','Management'), async (req, res, next) => {
  try { res.json(await Employee.find({ ...(req.query.department ? { department: req.query.department } : {}) }).populate('department','name').populate('site','name').sort('employeeNumber')); }
  catch (error) { next(error); }
});
router.get('/attendance', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.department) filter.department = req.query.department;
    if (req.query.from || req.query.to) filter.date = { ...(req.query.from ? { $gte: req.query.from } : {}), ...(req.query.to ? { $lte: req.query.to } : {}) };
    res.json(await Attendance.find(filter).populate('employee','employeeNumber fullName').populate('department','name').sort({ date: -1 }));
  } catch (error) { next(error); }
});
router.get('/rosters', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.department) filter.department = req.query.department;
    if (req.query.month) filter.month = Number(req.query.month);
    if (req.query.year) filter.year = Number(req.query.year);
    res.json(await Roster.find(filter).populate('department','name').populate('entries.employee','employeeNumber fullName').sort({ year: -1, month: -1 }));
  } catch (error) { next(error); }
});
router.get('/leave', async (req, res, next) => {
  try { res.json(await Leave.find().populate('employee','employeeNumber fullName').populate('department','name').sort({ createdAt: -1 })); }
  catch (error) { next(error); }
});
module.exports = router;

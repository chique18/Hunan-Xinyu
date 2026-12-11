const router = require('express').Router();
const Attendance = require('../models/Attendance');
const Roster = require('../models/Roster');
const { authenticate, allowRoles } = require('../middleware/auth');
const audit = require('../utils/audit');
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.employee) filter.employee = req.query.employee;
    if (req.query.department) filter.department = req.query.department;
    if (req.query.date) filter.date = req.query.date;
    if (req.query.from || req.query.to) filter.date = { ...(req.query.from ? { $gte: req.query.from } : {}), ...(req.query.to ? { $lte: req.query.to } : {}) };
    res.json(await Attendance.find(filter).populate('employee','employeeNumber fullName').populate('department','name').populate('site','name').populate('recordedBy','name').sort({ date: -1 }));
  } catch (error) { next(error); }
});

router.post('/', allowRoles('System Administrator','HR Manager','HR Officer','Department Supervisor'), async (req, res, next) => {
  try {
    const record = await Attendance.create({ ...req.body, recordedBy: req.user._id });
    await audit(req,'create','Attendance',record._id,null,record.toObject());
    res.status(201).json(record);
  } catch (error) { next(error); }
});

router.put('/:id', allowRoles('System Administrator','HR Manager','HR Officer','Department Supervisor'), async (req, res, next) => {
  try {
    const previous = await Attendance.findById(req.params.id);
    if (!previous) return res.status(404).json({ message: 'Attendance record not found' });
    const oldValues = previous.toObject();
    Object.assign(previous, req.body);
    await previous.save();
    await audit(req,'update','Attendance',previous._id,oldValues,previous.toObject());
    res.json(previous);
  } catch (error) { next(error); }
});

router.get('/discrepancies/:date', async (req, res, next) => {
  try {
    const date = req.params.date;
    const month = Number(date.slice(5,7));
    const year = Number(date.slice(0,4));
    const rosters = await Roster.find({ month, year, status: { $in: ['Approved','Published'] } }).populate('department','name');
    const attendance = await Attendance.find({ date }).populate('employee','employeeNumber fullName');
    const discrepancies = [];
    for (const roster of rosters) {
      for (const entry of roster.entries.filter(item => item.date === date)) {
        const actual = attendance.find(item => String(item.employee._id) === String(entry.employee));
        if (!actual || actual.status === 'Absent' || actual.status === 'Sick') {
          discrepancies.push({ employee: entry.employee, scheduledCode: entry.code, actualStatus: actual?.status || 'Missing' });
        }
      }
    }
    res.json(discrepancies);
  } catch (error) { next(error); }
});

module.exports = router;

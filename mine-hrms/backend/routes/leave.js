const router = require('express').Router();
const Leave = require('../models/Leave');
const Roster = require('../models/Roster');
const { authenticate, allowRoles } = require('../middleware/auth');
const audit = require('../utils/audit');
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.employee) filter.employee = req.query.employee;
    if (req.query.department) filter.department = req.query.department;
    if (req.query.status) filter.status = req.query.status;
    res.json(await Leave.find(filter).populate('employee','employeeNumber fullName').populate('department','name').populate('approvingOfficer','name').sort({ createdAt: -1 }));
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const leave = await Leave.create({ ...req.body, createdBy: req.user._id });
    await audit(req,'submit','Leave',leave._id,null,leave.toObject());
    res.status(201).json(leave);
  } catch (error) { next(error); }
});

router.post('/:id/decision', allowRoles('System Administrator','HR Manager','HR Officer'), async (req, res, next) => {
  try {
    if (!['Approved','Rejected','Under Review'].includes(req.body.status)) return res.status(400).json({ message: 'Invalid leave status' });
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: 'Leave request not found' });
    const previous = leave.toObject();
    leave.status = req.body.status;
    leave.approvingOfficer = req.user._id;
    leave.approvalComment = req.body.comment;
    await leave.save();
    if (leave.status === 'Approved') {
      await Roster.updateMany(
        { 'entries.employee': leave.employee, 'entries.date': { $gte: leave.startDate, $lte: leave.endDate } },
        { $set: { 'entries.$[entry].code': 'L' } },
        { arrayFilters: [{ 'entry.employee': leave.employee, 'entry.date': { $gte: leave.startDate, $lte: leave.endDate } }] }
      );
    }
    await audit(req,'leave-decision','Leave',leave._id,previous,leave.toObject(),req.body.comment);
    res.json(leave);
  } catch (error) { next(error); }
});

module.exports = router;

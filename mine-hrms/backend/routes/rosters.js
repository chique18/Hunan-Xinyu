const router = require('express').Router();
const Roster = require('../models/Roster');
const RosterCode = require('../models/RosterCode');
const Employee = require('../models/Employee');
const { authenticate, allowRoles } = require('../middleware/auth');
const audit = require('../utils/audit');
router.use(authenticate);

router.get('/codes', async (req, res, next) => {
  try { res.json(await RosterCode.find(req.query.active === 'all' ? {} : { active: true }).sort({ code: 1 })); }
  catch (error) { next(error); }
});
router.post('/codes', allowRoles('System Administrator','HR Manager'), async (req, res, next) => {
  try { res.status(201).json(await RosterCode.create(req.body)); } catch (error) { next(error); }
});
router.put('/codes/:id', allowRoles('System Administrator','HR Manager'), async (req, res, next) => {
  try {
    const code = await RosterCode.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!code) return res.status(404).json({ message: 'Roster code not found' });
    res.json(code);
  } catch (error) { next(error); }
});

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.department) filter.department = req.query.department;
    if (req.query.month) filter.month = Number(req.query.month);
    if (req.query.year) filter.year = Number(req.query.year);
    if (req.query.status) filter.status = req.query.status;
    res.json(await Roster.find(filter).populate('department','name code').populate('site','name code').populate('entries.employee','employeeNumber fullName').sort({ year: -1, month: -1 }));
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const roster = await Roster.findById(req.params.id).populate('department site entries.employee entries.shift');
    if (!roster) return res.status(404).json({ message: 'Roster not found' });
    res.json(roster);
  } catch (error) { next(error); }
});

router.post('/', allowRoles('System Administrator','HR Manager','HR Officer','Department Supervisor'), async (req, res, next) => {
  try {
    if (req.user.role === 'Department Supervisor' && String(req.user.department) !== String(req.body.department)) {
      return res.status(403).json({ message: 'You may only manage your assigned department' });
    }
    const employeeIds = [...new Set((req.body.entries || []).map(entry => String(entry.employee)))];
    if (employeeIds.length) {
      const activeCount = await Employee.countDocuments({ _id: { $in: employeeIds }, active: true });
      if (activeCount !== employeeIds.length) return res.status(400).json({ message: 'A roster contains an inactive employee' });
    }
    const roster = await Roster.create({ ...req.body, createdBy: req.user._id, modifiedBy: req.user._id });
    await audit(req,'create','Roster',roster._id,null,roster.toObject());
    res.status(201).json(roster);
  } catch (error) { next(error); }
});

router.put('/:id', allowRoles('System Administrator','HR Manager','HR Officer','Department Supervisor'), async (req, res, next) => {
  try {
    const roster = await Roster.findById(req.params.id);
    if (!roster) return res.status(404).json({ message: 'Roster not found' });
    if (roster.status === 'Published' || roster.status === 'Approved') return res.status(409).json({ message: 'Approved or published rosters require an authorised amendment' });
    if (req.user.role === 'Department Supervisor' && String(req.user.department) !== String(roster.department)) return res.status(403).json({ message: 'Permission denied' });
    const previous = roster.toObject();
    if (req.body.entries) roster.entries = req.body.entries;
    roster.status = req.body.status && ['Draft','Submitted'].includes(req.body.status) ? req.body.status : roster.status;
    roster.modifiedBy = req.user._id;
    await roster.save();
    await audit(req,'update','Roster',roster._id,previous,roster.toObject());
    res.json(roster);
  } catch (error) { next(error); }
});

router.post('/:id/submit', allowRoles('System Administrator','HR Manager','HR Officer','Department Supervisor'), async (req, res, next) => {
  try {
    const roster = await Roster.findById(req.params.id);
    if (!roster) return res.status(404).json({ message: 'Roster not found' });
    if (!['Draft','Rejected'].includes(roster.status)) return res.status(409).json({ message: 'Only draft or rejected rosters can be submitted' });
    const previous = roster.status;
    roster.status = 'Submitted';
    roster.submittedBy = req.user._id;
    roster.submittedAt = new Date();
    roster.modifiedBy = req.user._id;
    await roster.save();
    await audit(req,'submit','Roster',roster._id,{ status: previous },roster.toObject());
    res.json(roster);
  } catch (error) { next(error); }
});

router.post('/:id/approve', allowRoles('System Administrator','HR Manager','Management'), async (req, res, next) => {
  try {
    const roster = await Roster.findById(req.params.id);
    if (!roster) return res.status(404).json({ message: 'Roster not found' });
    if (roster.status !== 'Submitted') return res.status(409).json({ message: 'Roster must be submitted before approval' });
    const previous = roster.status;
    roster.status = req.body.publish ? 'Published' : 'Approved';
    roster.approvedBy = req.user._id;
    roster.approvedAt = new Date();
    await roster.save();
    await audit(req,'approve','Roster',roster._id,{ status: previous },roster.toObject(),req.body.reason);
    res.json(roster);
  } catch (error) { next(error); }
});

router.post('/:id/reject', allowRoles('System Administrator','HR Manager','Management'), async (req, res, next) => {
  try {
    const roster = await Roster.findById(req.params.id);
    if (!roster) return res.status(404).json({ message: 'Roster not found' });
    const previous = roster.status;
    roster.status = 'Rejected';
    roster.rejectionComment = req.body.comment || 'No comment provided';
    await roster.save();
    await audit(req,'reject','Roster',roster._id,{ status: previous },roster.toObject(),req.body.comment);
    res.json(roster);
  } catch (error) { next(error); }
});

module.exports = router;

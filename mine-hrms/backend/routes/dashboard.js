const router = require('express').Router();
const Employee = require('../models/Employee');
const Leave = require('../models/Leave');
const Roster = require('../models/Roster');
const Attendance = require('../models/Attendance');
const Department = require('../models/Department');
const { authenticate } = require('../middleware/auth');
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const today = new Date();
    const date = today.toISOString().slice(0,10);
    const month = today.getMonth() + 1;
    const year = today.getFullYear();
    const start = new Date(year, month-1, 1);
    const [total, active, onLeave, suspended, newThisMonth, pendingLeave, submittedRosters, departments, attendance] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ employmentStatus: 'Active', active: true }),
      Employee.countDocuments({ employmentStatus: 'On Leave' }),
      Employee.countDocuments({ employmentStatus: 'Suspended' }),
      Employee.countDocuments({ dateOfEmployment: { $gte: start }, active: true }),
      Leave.countDocuments({ status: { $in: ['Submitted','Under Review'] } }),
      Roster.countDocuments({ month, year, status: 'Submitted' }),
      Department.aggregate([{ $match: { active: true } }, { $lookup: { from: 'employees', localField: '_id', foreignField: 'department', as: 'employees' } }, { $project: { name: 1, count: { $size: '$employees' } } }]),
      Attendance.aggregate([{ $match: { date } }, { $group: { _id: '$status', count: { $sum: 1 } } }])
    ]);
    res.json({ totalEmployees: total, activeEmployees: active, employeesOnLeave: onLeave, suspendedEmployees: suspended, newEmployeesThisMonth: newThisMonth, pendingLeaveRequests: pendingLeave, rostersAwaitingApproval: submittedRosters, departments, attendanceToday: attendance, date });
  } catch (error) { next(error); }
});
module.exports = router;

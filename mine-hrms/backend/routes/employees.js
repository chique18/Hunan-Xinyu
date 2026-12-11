const router = require('express').Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const Employee = require('../models/Employee');
const EmployeeDocument = require('../models/EmployeeDocument');
const { authenticate, canManageEmployees, allowRoles } = require('../middleware/auth');
const audit = require('../utils/audit');
router.use(authenticate);

const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['application/pdf','image/jpeg','image/png','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    cb(allowed.includes(file.mimetype) ? null : new Error('Unsupported document type'), allowed.includes(file.mimetype));
  }
});

async function nextEmployeeNumber() {
  const last = await Employee.findOne().sort({ employeeNumber: -1 }).select('employeeNumber').lean();
  const next = last ? Number(String(last.employeeNumber).replace(/\D/g,'')) + 1 : 1;
  return `EMP${String(next).padStart(5,'0')}`;
}

router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const filter = {};
    if (req.query.search) filter.$text = { $search: req.query.search };
    if (req.query.department) filter.department = req.query.department;
    if (req.query.site) filter.site = req.query.site;
    if (req.query.status) filter.employmentStatus = req.query.status;
    if (req.query.jobTitle) filter.jobTitle = req.query.jobTitle;
    const [items, total] = await Promise.all([
      Employee.find(filter).populate('department','name code').populate('site','name code').populate('shift','name code').sort(req.query.sort || 'fullName').skip((page-1)*limit).limit(limit),
      Employee.countDocuments(filter)
    ]);
    res.json({ items, total, page, pages: Math.ceil(total/limit) });
  } catch (error) { next(error); }
});

router.post('/', canManageEmployees, async (req, res, next) => {
  try {
    const employee = await Employee.create({ ...req.body, employeeNumber: req.body.employeeNumber || await nextEmployeeNumber() });
    await audit(req,'create','Employee',employee._id,null,employee.toObject());
    res.status(201).json(employee);
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id).populate('department site shift supervisor');
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (error) { next(error); }
});

router.put('/:id', canManageEmployees, async (req, res, next) => {
  try {
    const previous = await Employee.findById(req.params.id);
    if (!previous) return res.status(404).json({ message: 'Employee not found' });
    const previousValues = previous.toObject();
    Object.assign(previous, req.body);
    await previous.save();
    await audit(req,'update','Employee',previous._id,previousValues,previous.toObject());
    res.json(previous);
  } catch (error) { next(error); }
});

router.post('/:id/transfer', canManageEmployees, async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    const previous = employee.toObject();
    employee.employmentHistory.push({
      department: employee.department, site: employee.site, jobTitle: employee.jobTitle, shift: employee.shift,
      from: employee.updatedAt || employee.createdAt, to: new Date(), reason: req.body.reason
    });
    if (req.body.department) employee.department = req.body.department;
    if (req.body.site) employee.site = req.body.site;
    if (req.body.jobTitle) employee.jobTitle = req.body.jobTitle;
    if (req.body.shift) employee.shift = req.body.shift;
    employee.employmentStatus = 'Transferred';
    await employee.save();
    await audit(req,'transfer','Employee',employee._id,previous,employee.toObject(),req.body.reason);
    res.json(employee);
  } catch (error) { next(error); }
});

router.post('/:id/documents', canManageEmployees, upload.single('document'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Document is required' });
    const document = await EmployeeDocument.create({
      employee: req.params.id, title: req.body.title || req.file.originalname,
      category: req.body.category || 'Other', filename: req.file.originalname,
      storedName: req.file.filename, mimeType: req.file.mimetype, size: req.file.size,
      uploadedBy: req.user._id
    });
    await Employee.findByIdAndUpdate(req.params.id, { $push: { documents: document._id } });
    await audit(req,'upload-document','EmployeeDocument',document._id,null,document.toObject());
    res.status(201).json(document);
  } catch (error) { next(error); }
});

router.get('/:id/documents', async (req, res, next) => {
  try { res.json(await EmployeeDocument.find({ employee: req.params.id }).sort({ createdAt: -1 })); }
  catch (error) { next(error); }
});

router.get('/documents/:documentId/download', async (req, res, next) => {
  try {
    const document = await EmployeeDocument.findById(req.params.documentId);
    if (!document) return res.status(404).json({ message: 'Document not found' });
    const file = path.join(uploadDir, document.storedName);
    res.setHeader('Content-Disposition', `attachment; filename="${document.filename.replace(/"/g,'')}"`);
    res.setHeader('Content-Type', document.mimeType || 'application/octet-stream');
    res.sendFile(file);
  } catch (error) { next(error); }
});

module.exports = router;

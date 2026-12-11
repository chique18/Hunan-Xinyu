require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Department = require('../models/Department');
const RosterCode = require('../models/RosterCode');
const User = require('../models/User');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  const departments = [
    ['General Workers','GW'], ['Drivers & Operators','DO'], ['Workshop','WK'],
    ['Drill Rig','DR'], ['Laboratory','LAB'], ['Security','SEC']
  ];
  for (const [name, code] of departments) {
    await Department.updateOne({ code }, { $set: { name, code, active: true } }, { upsert: true });
  }
  const codes = [
    ['D','Day Shift','#2563eb','work'], ['N','Night Shift','#4f46e5','work'],
    ['O','Off Duty','#94a3b8','other'], ['L','Leave','#16a34a','leave'],
    ['S','Sick Leave','#dc2626','leave'], ['A','Absent','#7f1d1d','absence'],
    ['T','Training','#0891b2','training'], ['H','Public Holiday','#ca8a04','holiday']
  ];
  for (const [code, description, colour, category] of codes) {
    await RosterCode.updateOne({ code }, { $set: { code, description, colour, category, active: true } }, { upsert: true });
  }
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    await User.updateOne(
      { email: process.env.ADMIN_EMAIL.toLowerLowerCase() },
      { $set: { name: 'System Administrator', role: 'System Administrator', active: true, passwordHash } },
      { upsert: true }
    );
  }
  console.log('Seed completed');
  await mongoose.disconnect();
}

seed().catch(error => { console.error(error); process.exit(1); });

const fs = require('fs');
let s = fs.readFileSync('api/src/models/student.model.js', 'utf8');
s = s.replace("    emergencyContact:    character: { type: Object, default: {} },\n    combination: { type: String, trim: true, default: '' },\n",
  "    character: { type: Object, default: {} },\n    combination: { type: String, trim: true, default: '' },\n    emergencyContact:");
fs.writeFileSync('api/src/models/student.model.js', s);
console.log('imerekebishwa');

const fs = require('fs');
const p = 'api/src/routes/academic.route.js';
let s = fs.readFileSync(p, 'utf8');
if (!s.includes('timetable')) {
  s = s.replace("const router = Router();",
    "const { getTimetable, addTimetable, deleteTimetable } = require('../controllers/timetable.controller.js');\nconst router = Router();");
  s = s.replace("module.exports = router;",
    "router.get('/timetable', getTimetable);\nrouter.post('/timetable', addTimetable);\nrouter.delete('/timetable/:id', deleteTimetable);\nmodule.exports = router;");
  fs.writeFileSync(p, s);
}
console.log('Routes za ratiba zimewashwa');

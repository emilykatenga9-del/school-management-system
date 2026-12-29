const fs = require('fs');
const rep = (file, from, to) => {
  let s = fs.readFileSync(file, 'utf8');
  if (!s.includes(from)) { console.log('HAIKUPATIKANA:', file, from.slice(0,50)); return; }
  fs.writeFileSync(file, s.replace(from, to)); console.log('sawa:', file, from.slice(0,40));
};
// Academic
rep('client/src/pages/AcademicDashboard.jsx', "import ResultsPanel from './ResultsPanel.jsx';", "import ResultsSystem from './ResultsSystem.jsx';");
rep('client/src/pages/AcademicDashboard.jsx', "{tab === 'results' && <ResultsPanel />}", "{tab === 'results' && <ResultsSystem mode=\"academic\" />}");
rep('client/src/pages/AcademicDashboard.jsx', "results: 'Matokeo & PDF'", "results: 'Matokeo Form I-VI'");
// Teacher
let t = fs.readFileSync('client/src/pages/TeacherDashboard.jsx', 'utf8');
const imp = t.match(/import ExamsPanel[^\n]*/);
if (imp && !t.includes('ResultsSystem')) { t = t.replace(imp[0], imp[0] + "\nimport ResultsSystem from './ResultsSystem.jsx';"); console.log('sawa: teacher import'); }
fs.writeFileSync('client/src/pages/TeacherDashboard.jsx', t);
rep('client/src/pages/TeacherDashboard.jsx', "children:[['exams','Alama za Masomo Yangu',FileText]]", "children:[['exams','Alama za Masomo Yangu',FileText],['results','Matokeo Form I-VI',FileText]]");
rep('client/src/pages/TeacherDashboard.jsx', "exams:'Alama za Masomo Yangu',", "exams:'Alama za Masomo Yangu', results:'Matokeo Form I-VI',");
rep('client/src/pages/TeacherDashboard.jsx', "{tab==='exams' && <ExamsPanel mode=\"teacher\"/>}", "{tab==='exams' && <ExamsPanel mode=\"teacher\"/>}\n      {tab==='results' && <ResultsSystem mode=\"teacher\"/>}");

const fs = require('fs');
const p = 'client/src/pages/AcademicDashboard.jsx';
let s = fs.readFileSync(p, 'utf8');
s = s.replace("import TimetablePanel from './TimetablePanel.jsx';",
  "import TimetablePanel from './TimetablePanel.jsx';\nimport ResultsPanel from './ResultsPanel.jsx';");
s = s.replace("import { FileText, CalendarDays, LogOut }", "import { FileText, CalendarDays, BarChart3, LogOut }");
s = s.replace("<button style={tabBtn(tab==='exams')}",
  "<button style={tabBtn(tab==='results')} onClick={()=>setTab('results')}><BarChart3 size={17}/> Matokeo & PDF</button>\n      <button style={tabBtn(tab==='exams')}");
s = s.replace("{tab === 'timetable' ? <TimetablePanel/> : <ExamsPanel mode=\"academic\"/>}",
  "{tab === 'timetable' ? <TimetablePanel/> : tab === 'results' ? <ResultsPanel/> : <ExamsPanel mode=\"academic\"/>}");
fs.writeFileSync(p, s);
console.log('Tab ya Matokeo imewashwa');

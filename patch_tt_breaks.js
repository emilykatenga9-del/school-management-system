const fs = require('fs');
const p = 'client/src/pages/TimetablePanel.jsx';
let s = fs.readFileSync(p, 'utf8');

s = s.replace("const DEFAULT_TIMES = ['07:30-08:10','08:10-08:50','08:50-09:30','09:30-10:10','10:30-11:10','11:10-11:50','11:50-12:30','12:30-13:10','14:00-14:40','14:40-15:20'];",
`const DEFAULT_TIMES = ['07:30-08:10','08:10-08:50','08:50-09:30','09:30-10:10','10:10-10:30','10:30-11:10','11:10-11:50','11:50-12:30','12:30-13:10','13:10-14:00','14:00-14:40','14:40-15:20'];
const BREAKS = { '10:10-10:30': 'MAPUMZIKO', '13:10-14:00': 'CHAKULA CHA MCHANA' };`);

// Screen: break row ichukue mstari mzima, na namba ya kipindi
s = s.replace(`<tbody>{times.map(t => <tr key={t}><td><b>{t}</b></td>`,
`<tbody>{times.map((t, ti) => BREAKS[t]
        ? <tr key={t} style={{ background: 'rgba(245,158,11,.18)' }}><td><b>{t}</b></td><td colSpan={classes.length}><b>{BREAKS[t]}</b></td></tr>
        : <tr key={t}><td><b>P{times.slice(0, ti + 1).filter(x => !BREAKS[x]).length}</b><br /><small>{t}</small></td>`);

// PDF: break row pia
s = s.replace("const cells = classes.map(c => { const x = cell(c._id, t, d); return '<td>' + (x ? '<b>' + x.subject + '</b><br><small>' + initials(x.teacher) + '</small>' : '') + '</td>'; }).join('');",
`if (BREAKS[t]) return '<tr style="background:#fef3c7">' + (i === 0 ? '<td rowspan="' + allTimes.length + '"><b>' + DAYS[d] + '</b></td>' : '') + '<td>' + t + '</td><td colspan="' + classes.length + '"><b>' + BREAKS[t] + '</b></td></tr>';
      const cells = classes.map(c => { const x = cell(c._id, t, d); return '<td>' + (x ? '<b>' + x.subject + '</b><br><small>' + initials(x.teacher) + '</small>' : '') + '</td>'; }).join('');`);

fs.writeFileSync(p, s);
console.log('Mapumziko na chakula vimeongezwa');

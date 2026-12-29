const fs = require('fs');
const p = 'client/src/pages/ExamsPanel.jsx';
let s = fs.readFileSync(p, 'utf8');

s = s.replace("  const classStudents =",
`  const uploadFile = async (id, kind, file) => {
    if (!file) return;
    const fd = new FormData(); fd.append('file', file);
    const r = await fetch(base + '/exams/' + id + '/' + kind, { method: 'POST', headers: { Authorization: headers().Authorization }, body: fd });
    const d = await r.json(); setMsg(d.message); load();
  };
  const printExamTimetable = () => {
    const rows = [...exams].sort((a,b) => new Date(a.examDate) - new Date(b.examDate)).map(x =>
      '<tr><td>' + new Date(x.examDate).toLocaleDateString('en-GB') + '</td><td>' + x.startTime + ' - ' + x.endTime + '</td><td class="left"><b>' + x.subject + '</b><br><small>' + x.title + '</small></td><td>' + (x.class?.className || '-') + '</td><td>' + (x.venue || '-') + '</td><td>' + (x.invigilator?.user ? x.invigilator.user.firstName + ' ' + x.invigilator.user.lastName : '-') + '</td></tr>').join('');
    const w = window.open('', '_blank');
    w.document.write('<html><head><title>Ratiba ya Mitihani</title><style>@page{size:A4 portrait;margin:12mm}body{font-family:Arial}h2{text-align:center;margin:0}h3{text-align:center;color:#555;margin:4px 0 14px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:7px;text-align:center;font-size:12px}th{background:#1e3a5f;color:#fff}.left{text-align:left}</style></head><body>'
      + '<h2>RATIBA YA MITIHANI</h2><h3>Na wasimamizi wa mitihani (Invigilators)</h3>'
      + '<table><tr><th>Tarehe</th><th>Muda</th><th class="left">Somo</th><th>Darasa</th><th>Ukumbi</th><th>Msimamizi</th></tr>' + rows + '</table>'
      + '<p style="margin-top:20px;font-size:12px">Academic: __________________ &nbsp;&nbsp; Mkuu wa Shule: __________________</p>'
      + '<script>window.onload=()=>window.print()<\\/script></body></html>');
    w.document.close();
  };
  const classStudents =`);

s = s.replace('<span className="badge">{exams.length}</span></div>',
  '<div style={{display:\'flex\',gap:8,alignItems:\'center\'}}><span className="badge">{exams.length}</span>{mode !== \'admin\' && <button style={btn} onClick={printExamTimetable} disabled={!exams.length}>Ratiba ya Mitihani PDF</button>}</div></div>');

s = s.replace("{mode !== 'admin' && x.resultStatus !== 'published' && <button style={btn} onClick={() => open(x)}>Ingiza Alama</button>}",
`{mode !== 'admin' && <>
              <label style={{...btn, display:'inline-block'}}>{x.paperUrl ? 'Badili Karatasi' : 'Pakia Karatasi'}<input type="file" accept="application/pdf" hidden onChange={e => uploadFile(x._id, 'paper', e.target.files[0])} /></label>
              {x.paperUrl && <a style={btn} href={'http://localhost:5000' + x.paperUrl} target="_blank" rel="noreferrer">Angalia</a>}
              <label style={{...btn, display:'inline-block'}}>{x.markingSchemeUrl ? 'Badili Scheme' : 'Pakia Scheme'}<input type="file" accept="application/pdf" hidden onChange={e => uploadFile(x._id, 'marking-scheme', e.target.files[0])} /></label>
              {x.markingSchemeUrl && <a style={btn} href={'http://localhost:5000' + x.markingSchemeUrl} target="_blank" rel="noreferrer">Scheme</a>}
              <select style={{...btn, marginRight:6}} value={x.invigilator?._id || ''} onChange={e => act('/exams/' + x._id, 'PATCH', { invigilator: e.target.value || null })}>
                <option value="">Msimamizi...</option>{teachers.map(t => <option key={t._id} value={t._id}>{t.user?.firstName} {t.user?.lastName}</option>)}
              </select>
            </>}
            {mode !== 'admin' && x.resultStatus !== 'published' && <button style={btn} onClick={() => open(x)}>Ingiza Alama</button>}`);

fs.writeFileSync(p, s);
console.log('Vitufe vya upload vimewashwa');

const fs = require('fs');
const p = 'client/src/pages/TimetablePanel.jsx';
let s = fs.readFileSync(p, 'utf8');

const start = s.indexOf("    <div style={{ display: 'flex', gap: 8, marginBottom: 12");
const end = s.indexOf("    {classes.length < 6");
const block = `    {[1,2,3,4,5].map(d => {
      const dEntries = entries.filter(x => x.day === d);
      const dTimes = [...new Set([...DEFAULT_TIMES, ...dEntries.map(x => x.startTime + '-' + x.endTime)])].sort();
      return <div key={d} style={{ marginBottom: 26 }}>
        <h4 style={{ margin: '0 0 8px', padding: '8px 12px', background: '#1e3a5f', color: '#fff', borderRadius: 8 }}>{DAYS[d].toUpperCase()}</h4>
        <div style={{ overflowX: 'auto' }}><table className="tt-grid">
          <thead><tr><th>Muda</th>{classes.map(c => <th key={c._id}>{c.className}</th>)}</tr></thead>
          <tbody>{dTimes.map((t, ti) => BREAKS[t]
            ? <tr key={t} style={{ background: 'rgba(245,158,11,.18)' }}><td><b>{t}</b></td><td colSpan={classes.length}><b>{BREAKS[t]}</b></td></tr>
            : <tr key={t}><td><b>P{dTimes.slice(0, ti + 1).filter(x => !BREAKS[x]).length}</b><br /><small>{t}</small></td>
              {classes.map(c => { const x = cell(c._id, t, d); return <td key={c._id}>
                {x ? <div><b>{x.subject}</b><br /><small className="muted">{initials(x.teacher)}</small>
                  <button title="Futa" onClick={() => del(x._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}><Trash2 size={13} /></button></div> : ''}
              </td>; })}</tr>)}</tbody></table></div>
      </div>;
    })}
`;
s = s.slice(0, start) + block + s.slice(end);
fs.writeFileSync(p, s);
console.log('Siku zote zinaonekana');

import { useState } from 'react';
import { MoreHorizontal, LogOut, X } from 'lucide-react';
export default function BottomNav({ menu, tab, go, onLogout }) {
  const [sheet, setSheet] = useState(false);
  const items = menu.flatMap(m => Array.isArray(m) ? [m] : (m.children ? m.children : [[m.key, m.label, m.Icon]]));
  const main = items.slice(0, 4), rest = items.slice(4);
  const pick = (k) => { go(k); setSheet(false); window.scrollTo(0, 0); };
  return (<>
    <nav className="bottom-nav">
      {main.map(([k, l, I]) => (
        <button key={k} className={tab === k ? 'active' : ''} onClick={() => pick(k)}><I size={22} /><span>{l.split(' ')[0]}</span></button>
      ))}
      <button className={rest.some(r => r[0] === tab) ? 'active' : ''} onClick={() => setSheet(true)}><MoreHorizontal size={22} /><span>Zaidi</span></button>
    </nav>
    {sheet && (
      <div className="sheet-bg" onClick={() => setSheet(false)}>
        <div className="sheet" onClick={e => e.stopPropagation()}>
          <div className="sheet-head"><b>Zaidi</b><button onClick={() => setSheet(false)}><X size={20} /></button></div>
          {rest.map(([k, l, I]) => (
            <button key={k} className="sheet-item" onClick={() => pick(k)}><I size={20} />{l}</button>
          ))}
          <button className="sheet-item danger" onClick={onLogout}><LogOut size={20} />Logout</button>
        </div>
      </div>
    )}
  </>);
}














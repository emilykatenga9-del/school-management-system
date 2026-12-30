import { useEffect, useState } from 'react';
import EventBanner from './EventBanner.jsx';
import BottomNav from './BottomNav.jsx';
import api from '../lib/api.js';
import PaymentsPanel from './PaymentsPanel.jsx';
import TransactionsPanel from './TransactionsPanel.jsx';
import ControlNumbersPanel from './ControlNumbersPanel.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Wallet, Receipt, TrendingUp, Banknote, Megaphone, LogOut, GraduationCap, ChevronRight, ChevronDown } from 'lucide-react';

const menu = [
  { key: 'home', label: 'Home', Icon: LayoutDashboard },
  { key: 'fedha', label: 'Fedha', Icon: Wallet, children: [
    ['payments', 'Fees & Payments', Receipt],
    ['transactions', 'Payments Yaliyoingia', Banknote],
    ['control', 'Control Number', Receipt],
    ['debts', 'Madeni', TrendingUp],
    ['payroll', 'Payroll', Banknote],
  ]},
  { key: 'announcements', label: 'Announcements', Icon: Megaphone },
];
const labels = { home: 'Home', payments: 'Fees & Payments', transactions: 'Payments Yaliyoingia', control: 'Control Number za Students', debts: 'Madeni', payroll: 'Payroll', announcements: 'Announcements' };

function Announcements() {
  const [ann, setAnn] = useState([]);
  useEffect(() => { api.get('/accountant/announcements').then(r => setAnn(r.data.data || [])).catch(() => {}); }, []);
  return <div className="card"><h3 className="card-title">Announcements</h3>
    {ann.length === 0 ? <p className="muted">No announcements yet.</p> :
      ann.map(a => <div key={a._id} style={{borderBottom:'1px solid #e2e8f0',padding:'10px 0'}}>
        <b>{a.title}</b><p style={{margin:'4px 0'}}>{a.content}</p>
        <small className="muted">{new Date(a.createdAt).toLocaleDateString('en-GB')}</small>
      </div>)}
  </div>;
}

export default function AccountantDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('home');
  const [open, setOpen] = useState({ fedha: true });
  const go = (k) => {
    setTab(k);
    const parent = menu.find(m => m.children?.some(c => c[0] === k));
    if (parent) setOpen(o => ({ ...o, [parent.key]: true }));
  };
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <div className="admin-logo"><span className="logo-badge"><GraduationCap size={26} /></span>
          <div><b>Accountant Office</b><small>{user?.firstName} {user?.lastName}</small></div></div>
        <p className="side-label">MENU YA FEDHA</p>
        {menu.map(({ key, label, Icon, children }) => !children ? (
          <button key={key} className={tab === key ? 'active' : ''} onClick={() => go(key)}>
            <Icon size={19} />{label}<ChevronRight size={16} className="side-arrow" />
          </button>
        ) : (
          <div key={key}>
            <button className={children.some(c => c[0] === tab) ? 'active' : ''}
              onClick={() => setOpen(o => ({ ...o, [key]: !o[key] }))}>
              <Icon size={19} />{label}
              {open[key] ? <ChevronDown size={16} className="side-arrow" /> : <ChevronRight size={16} className="side-arrow" />}
            </button>
            {open[key] && children.map(([k, l, I]) => (
              <button key={k} className={tab === k ? 'active' : ''} onClick={() => go(k)}
                style={{ paddingLeft: 44, fontSize: 14 }}>
                <I size={16} />{l}
              </button>
            ))}
          </div>
        ))}
        <button className="logout" onClick={() => { logout(); navigate('/login'); }}><LogOut size={18} /> Logout</button>
      </aside>
      <main className="admin-main">
        <div className="topbar"><div><h3 style={{color:'#fff'}}>{labels[tab]}</h3>
          <p style={{color:'#cbd5e1'}}>{user?.firstName} {user?.lastName}</p></div></div>
        <section className="hero"><div>
          <h1>Welcome, {user?.firstName}</h1>
          <p>Wewe ndiye unajaza malipo. Mkuu anaona ripoti tu.</p>
        </div></section><EventBanner />
        {tab === 'home' && <>
          <div className="module-grid">
            {[[Wallet,'Fees & Payments','Kujaza na kubadili malipo','payments','#2563eb'],
              [TrendingUp,'Madeni','Students wenye madeni ya ada','debts','#ea580c'],
              [Banknote,'Payroll','Teachers na wafanyakazi','payroll','#16a34a'],
              [Megaphone,'Announcements','Kutoka kwa Mkuu','announcements','#7c3aed']]
              .map(([Icon,t,d,k,color]) =>
              <button key={k} className="module-box" onClick={() => go(k)} style={{textAlign:'left',cursor:'pointer',border:'none'}}>
                <Icon size={22} color={color} /><b>{t}</b><span>{d}</span>
              </button>)}
          </div>
          <Announcements />
        </>}
        {tab === 'payments' && <PaymentsPanel mode="accountant" />}
        {tab === 'transactions' && <TransactionsPanel role="accountant" />}
        {tab === 'control' && <ControlNumbersPanel mode="accountant" />}
        {(tab === 'debts' || tab === 'payroll') &&
          <div className="card"><h3 className="card-title">{labels[tab]}</h3>
            <p className="muted">Sehemu hii bado haijaunganishwa. Kwa sasa tumia Fees & Payments.</p></div>}
        {tab === 'announcements' && <Announcements />}
      </main><BottomNav menu={menu} tab={tab} go={setTab} onLogout={() => { logout(); navigate('/login'); }} />
    </div>
  );
}






import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../lib/api.js';
import TeacherForms from './TeacherForms.jsx';
import TeacherDashboard from './TeacherDashboard.jsx';
import StudentDashboard from './StudentDashboard.jsx';
import StudentSubmissions from './StudentSubmissions.jsx';
import TeacherSubmissions from './TeacherSubmissions.jsx';

const SECTIONS = {
  student: ['announcements','events','lessons','assignments','exams','quizzes','homeworks','attendance','payments','resources','complaints'],
  teacher: ['my-classes','my-students','announcements','events','lessons','assignments','exams','quizzes','homeworks','attendance','resources'],
  guardian: ['my-students','announcements','events','assignments','submissions','resources','payments','attendance','complaints'],
};

function attSummary(items) {
  const n = (st) => items.filter((x) => x.status === st).length;
  const total = items.length;
  const pct = total ? Math.round(((n('present') + n('late')) / total) * 100) : 0;
  return 'Attendance: ' + pct + '% | present ' + n('present') + ' | late ' + n('late') + ' | absent ' + n('absent') + ' | excused ' + n('excused') + ' | jumla ' + total;
}
function paySummary(items) {
  const sum = (k) => items.reduce((a, x) => a + (x[k] || 0), 0);
  const fmt = (n) => n.toLocaleString() + ' TZS';
  return 'Total: ' + fmt(sum('amount')) + ' | Imelipwa: ' + fmt(sum('amountPaid')) + ' | Balance: ' + fmt(sum('amount') - sum('amountPaid'));
}
function label(item) {
  if (item.amount !== undefined && item.purpose) return item.title + ' - ' + item.amount.toLocaleString() + ' TZS, paid ' + (item.amountPaid || 0).toLocaleString() + ', balance ' + Math.max(item.amount - (item.amountPaid || 0), 0).toLocaleString() + ' (' + item.status + ')';
  if (item.date && item.status) return new Date(item.date).toLocaleDateString() + ' - ' + item.status + (item.student?.user ? ' - ' + item.student.user.firstName + ' ' + item.student.user.lastName : '');
  return item.assignmentName || item.assignment?.assignmentName || item.resourceName || item.title || item.name || item.className || item.subject ||
    (item.user ? item.user.firstName + ' ' + item.user.lastName : null) ||
    item.description || item.status || item._id;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sections = SECTIONS[user.role] || [];
    Promise.all(sections.map(async (s) => {
      try {
        const res = await api.get('/' + user.role + '/' + s);
        return [s, res.data.data || [], null];
      } catch (e) {
        return [s, [], e.response?.data?.message || e.message];
      }
    })).then((results) => {
      const d = {}, er = {};
      results.forEach(([s, items, err]) => { d[s] = items; if (err) er[s] = err; });
      setData(d); setErrors(er); setLoading(false);
    });
  }, [user.role]);

  if (user.role === 'teacher') return <TeacherDashboard />;
  if (user.role === 'student') return <StudentDashboard />;
  return (
    <div className="dashboard">
      <header>
        <h1>{user.role} Dashboard</h1>
        <button onClick={() => { logout(); navigate('/login'); }}>Logout</button>
      </header>
      <div className="card">
        <h2>{user.firstName} {user.lastName}</h2>
        <p>{user.email} | {user.role}</p>
      </div>
      {user.role === 'teacher' && <><TeacherForms /><TeacherSubmissions /></>}
      {user.role === 'student' && <StudentSubmissions />}{loading && <p>Inapakia...</p>}
      {(SECTIONS[user.role] || []).map((s) => (
        <div className="card" key={s}>
          <h3>{s} ({data[s]?.length ?? 0})</h3>
          {errors[s] && <p style={{color:'red'}}>{errors[s]}</p>}
          {!errors[s] && data[s]?.length === 0 && <p>No data yet.</p>}
          {s === 'payments' && data[s]?.length > 0 && <p><b>{paySummary(data[s])}</b></p>}
          {s === 'attendance' && data[s]?.length > 0 && <p><b>{attSummary(data[s])}</b></p>}
          <ul>
            {(data[s] || []).slice(0, 10).map((item) => (
              <li key={item._id}>{label(item)}{(item.assignmentFileUrl || item.fileUrl || item.resourceUrl) && <> - <a href={(item.assignmentFileUrl || item.fileUrl || item.resourceUrl).startsWith('/') ? (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '' + (item.assignmentFileUrl || item.fileUrl || item.resourceUrl) : (item.assignmentFileUrl || item.fileUrl || item.resourceUrl)} target="_blank" rel="noreferrer">PDF</a></>}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}























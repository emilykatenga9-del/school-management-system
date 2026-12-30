import { useEffect, useState } from 'react';
import api from '../lib/api.js';

export default function TeacherSubmissions() {
  const [assignments, setAssignments] = useState([]);
  const [subs, setSubs] = useState([]);
  const [grades, setGrades] = useState({});
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/teacher/assignments')
      .then(r => setAssignments(r.data.data || []))
      .catch(e => setMsg(e.response?.data?.message || e.message));
  }, []);

  const view = async (id) => {
    try {
      const r = await api.get('/teacher/assignments/' + id + '/submissions');
      setSubs(r.data.data || []);
      setMsg('Submissions: ' + (r.data.data || []).length);
    } catch (e) { setMsg(e.response?.data?.message || e.message); }
  };

  const grade = async (id) => {
    try {
      await api.patch('/teacher/submissions/' + id + '/grade', {
        score: Number(grades[id + '_score']),
        feedback: grades[id + '_feedback'] || '',
      });
      setMsg('Imegradiwa!');
      setSubs(subs.map(s => s._id === id ? { ...s, score: Number(grades[id + '_score']), feedback: grades[id + '_feedback'] || '', status: 'Graded' } : s));
    } catch (e) { setMsg(e.response?.data?.message || e.message); }
  };

  return (
    <div className="card">
      <h3>Submissions za Students</h3>
      {msg && <p>{msg}</p>}
      {assignments.map(a => (
        <div key={a._id}>
          <b>{a.assignmentName}</b>{' '}
          {a.assignmentFileUrl && <a href={(import.meta.env.VITE_API_URL || 'http://localhost:5000') + '' + a.assignmentFileUrl} target="_blank" rel="noreferrer">PDF </a>}<button onClick={() => view(a._id)}>Ona submissions</button>
        </div>
      ))}
      {subs.map(s => (
        <div key={s._id} style={{borderTop:'1px solid #ddd', padding:'10px 0'}}>
          <b>{s.student?.user?.firstName} {s.student?.user?.lastName}</b> - {s.status}
          <p>{s.answerText || '(hakuna jibu la maandishi)'}</p>
          {s.fileUrl && <p><a href={(import.meta.env.VITE_API_URL || 'http://localhost:5000') + '' + s.fileUrl} target="_blank" rel="noreferrer">Fungua PDF ya student</a></p>}
          <input type="number" min="0" max="100" placeholder="score" defaultValue={s.score ?? ''}
            onChange={e => setGrades({ ...grades, [s._id + '_score']: e.target.value })} />
          <input placeholder="feedback" defaultValue={s.feedback || ''}
            onChange={e => setGrades({ ...grades, [s._id + '_feedback']: e.target.value })} />
          <button onClick={() => grade(s._id)}>Grade</button>
        </div>
      ))}
    </div>
  );
}












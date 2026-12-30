import { useEffect, useState } from 'react';
import api from '../lib/api.js';

export default function StudentSubmissions() {
  const [assignments, setAssignments] = useState([]);
  const [mine, setMine] = useState([]);
  const [answers, setAnswers] = useState({});
  const [files, setFiles] = useState({});
  const [msg, setMsg] = useState('');

  const load = async () => {
    const [a, m] = await Promise.all([
      api.get('/student/assignments'),
      api.get('/student/my-submissions'),
    ]);
    setAssignments(a.data.data || []);
    setMine(m.data.data || []);
  };
  useEffect(() => { load().catch(e => setMsg(e.response?.data?.message || e.message)); }, []);

  const submit = async (id) => {
    try {
      const fd = new FormData(); fd.append('answerText', answers[id] || ''); if (files[id]) fd.append('file', files[id]); await api.post('/student/assignments/' + id + '/submit', fd);
      setMsg('Imewasilishwa!');
      load();
    } catch (e) { setMsg(e.response?.data?.message || e.message); }
  };

  return (
    <div className="card">
      <h3>Wasilisha Assignment</h3>
      {msg && <p>{msg}</p>}
      {assignments.map(a => {
        const sub = mine.find(m => (m.assignment?._id || m.assignment) === a._id);
        return (
          <div key={a._id} style={{borderTop:'1px solid #ddd', padding:'10px 0'}}>
            <b>{a.assignmentName}</b> - {a.assignmentDescription}
            <p>Due: {a.dueDate?.slice(0,10)} {sub && '| Status: ' + sub.status + (sub.score != null ? ' | Score: ' + sub.score : '') + (sub.feedback ? ' | ' + sub.feedback : '')}</p>
            {a.assignmentFileUrl && <p><a href={(import.meta.env.VITE_API_URL || 'http://localhost:5000') + '' + a.assignmentFileUrl} target="_blank" rel="noreferrer">Download Assignment PDF</a></p>}
            {sub?.fileUrl && <p><a href={(import.meta.env.VITE_API_URL || 'http://localhost:5000') + '' + sub.fileUrl} target="_blank" rel="noreferrer">PDF uliyowasilisha</a></p>}
            <textarea placeholder="Andika jibu lako" defaultValue={sub?.answerText || ''}
              onChange={e => setAnswers({ ...answers, [a._id]: e.target.value })} style={{width:'100%'}} />
            <label>PDF ya jibu (optional) <input type="file" accept="application/pdf" onChange={e => setFiles({ ...files, [a._id]: e.target.files[0] })} /></label> <button onClick={() => submit(a._id)}>{sub ? 'Send tena' : 'Wasilisha'}</button>
          </div>
        );
      })}
      {assignments.length === 0 && <p>No assignment bado.</p>}
    </div>
  );
}











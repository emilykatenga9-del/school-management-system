const fs = require('fs');
// 1. Ondoa viboksi visivyofanya kazi
let d = fs.readFileSync('client/src/pages/AcademicDashboard.jsx', 'utf8');
d = d.replace(/<div className="module-grid">[\s\S]*?<\/div>\s*<ExamsPanel/, '<ExamsPanel');
fs.writeFileSync('client/src/pages/AcademicDashboard.jsx', d);

// 2. Form ijipange, isitoke nje
const p = 'client/src/pages/ExamsPanel.jsx';
let s = fs.readFileSync(p, 'utf8');
s = s.replace('<form className="admin-form" onSubmit={create} style={{ margin: \'16px 0\' }}>',
  '<form className="admin-form" onSubmit={create} style={{ margin: \'16px 0\', display: \'grid\', gridTemplateColumns: \'repeat(auto-fit, minmax(190px, 1fr))\', gap: 14 }}>');
s = s.replace('return (<div className="card">',
  'return (<div className="card"><style>{".admin-form input,.admin-form select{width:100%;box-sizing:border-box}.admin-form>div{min-width:0}"}</style>');
fs.writeFileSync(p, s);
console.log('Layout imekamilika');

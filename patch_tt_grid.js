const fs = require('fs');
const p = 'client/src/pages/TimetablePanel.jsx';
let s = fs.readFileSync(p, 'utf8');
s = s.replace('<div style={{ overflowX: \'auto\' }}><table className="data-table">',
`<style>{\`.tt-grid{width:100%;border-collapse:collapse;table-layout:fixed}
.tt-grid th,.tt-grid td{border:1px solid rgba(148,163,184,.35);padding:8px 4px;text-align:center;vertical-align:middle;word-break:break-word}
.tt-grid th{background:rgba(30,58,95,.55);font-size:12px;text-transform:uppercase}
.tt-grid td:first-child,.tt-grid th:first-child{width:104px;font-size:12px}\`}</style>
    <div style={{ overflowX: 'auto' }}><table className="tt-grid">`);
fs.writeFileSync(p, s);
console.log('Grid imekaa kwenye columns');

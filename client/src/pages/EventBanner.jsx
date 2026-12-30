import { useState } from 'react';
import { ChevronDown, ChevronUp, PartyPopper } from 'lucide-react';

// Eid hutegemea kuonekana kwa mwezi, tarehe hizi ni za kukadiria
const EID = {
  2026: [['03-20','Eid al-Fitr','🌙'],['05-27','Eid al-Adha','🐑']],
  2027: [['03-10','Eid al-Fitr','🌙'],['05-17','Eid al-Adha','🐑']],
  2028: [['02-28','Eid al-Fitr','🌙'],['05-06','Eid al-Adha','🐑']],
  2029: [['02-17','Eid al-Fitr','🌙'],['04-25','Eid al-Adha','🐑']],
  2030: [['02-06','Eid al-Fitr','🌙'],['04-14','Eid al-Adha','🐑']],
};
const FIXED = [
  ['01-01','Year New','🎆','Heri ya Year New!'],
  ['01-12','Mapinduzi Zanzibar','🇹🇿','Sikukuu ya Mapinduzi'],
  ['04-07','Karume Day','🇹🇿','Kumbukumbu ya Karume'],
  ['04-26','Siku ya Muungano','🇹🇿','Heri ya Muungano'],
  ['05-01','Siku ya Wafanyakazi','🛠️','Heri ya Mei Mosi'],
  ['07-07','Saba Saba','🇹🇿','Heri ya Saba Saba'],
  ['08-08','Nane Nane','🌾','Heri ya Nane Nane'],
  ['10-14','Nyerere Day','🕯️','Kumbukumbu ya Teacher Nyerere'],
  ['12-09','Siku ya Uhuru','🇹🇿','Heri ya Uhuru'],
  ['12-25','Christmas','🎄','Heri ya Christmas!'],
  ['12-26','Boxing Day','🎁','Heri ya Boxing Day'],
];
const PREP = {
  'Christmas': ['Kupamba mti na madarasa','Kuandaa nyimbo za Christmas (carols)','Kupanga misa/ibada ya shule','Zawadi za wanafunzi na walimu','Timetable ya likizo na kufunga shule','Kadi za salamu kwa wazazi'],
  'Eid al-Fitr': ['Kuthibitisha tarehe ya mwezi','Swala ya Eid na dua','Sadaka ya Fitr kwa wahitaji','Mavazi mapya na chakula cha sherehe','Salamu kwa wazazi na walimu','Timetable ya likizo'],
  'Eid al-Adha': ['Kuthibitisha tarehe ya mwezi','Swala ya Eid','Maandalizi ya kuchinja na kugawa nyama','Sadaka kwa wahitaji','Salamu kwa wazazi na walimu','Timetable ya likizo'],
  'Year New': ['Kushukuru kwa mwaka uliopita','Malengo ya mwaka mpya','Kalenda ya shule ya mwaka mzima','Timetable ya kufungua shule','Salamu kwa wazazi'],
  'Pasaka': ['Ibada ya Pasaka','Nyimbo za ufufuo','Mapambo ya madarasa','Timetable ya likizo'],
};
const DEFAULT_PREP = ['Announcement kwa wazazi na wanafunzi','Timetable ya siku hiyo','Mapambo ya shule','Shughuli za wanafunzi'];

function easter(y){ const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1; return new Date(y,mo-1,da); }

function upcoming(){
  const now=new Date(); now.setHours(0,0,0,0);
  const list=[];
  [now.getFullYear(), now.getFullYear()+1].forEach(y=>{
    FIXED.forEach(([md,name,icon,greet])=>list.push({date:new Date(y+'-'+md+'T00:00:00'),name,icon,greet}));
    (EID[y]||[]).forEach(([md,name,icon])=>list.push({date:new Date(y+'-'+md+'T00:00:00'),name,icon,greet:'Eid Mubarak!'}));
    list.push({date:easter(y),name:'Pasaka',icon:'✝️',greet:'Heri ya Pasaka!'});
  });
  return list.map(e=>({...e,days:Math.round((e.date-now)/86400000)}))
    .filter(e=>e.days>=-1 && e.days<=30).sort((a,b)=>a.days-b.days)[0];
}

export default function EventBanner(){
  const ev=upcoming();
  const [open,setOpen]=useState(false);
  const key='prep-'+(ev?ev.name+'-'+ev.date.getFullYear():'');
  const [done,setDone]=useState(()=>{ try{return JSON.parse(localStorage.getItem(key)||'[]');}catch{return[];} });
  if(!ev) return null;
  const prep=PREP[ev.name]||DEFAULT_PREP;
  const toggle=(i)=>{ const n=done.includes(i)?done.filter(x=>x!==i):[...done,i]; setDone(n); localStorage.setItem(key,JSON.stringify(n)); };
  const when=ev.days===0?'Ni leo! 🎉':ev.days===1?'Ni kesho!':'Zimebaki siku '+ev.days;
  return (
    <section className="event-banner">
      <div className="event-head" onClick={()=>setOpen(!open)}>
        <span className="event-icon">{ev.icon}</span>
        <div className="event-text"><b>{ev.days<=1?ev.greet:ev.name+' inakaribia'}</b>
          <p>{when} · {ev.date.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})} · Maandalizi {done.length}/{prep.length}</p></div>
        {open?<ChevronUp size={20}/>:<ChevronDown size={20}/>}
      </div>
      {open&&<div className="event-prep">
        <p className="event-prep-title"><PartyPopper size={16}/> List ya maandalizi</p>
        {prep.map((p,i)=>(
          <label key={i} className={done.includes(i)?'done':''}>
            <input type="checkbox" checked={done.includes(i)} onChange={()=>toggle(i)}/> {p}
          </label>
        ))}
      </div>}
    </section>
  );
}




import { useEffect, useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
export default function InstallApp(){
  const [prompt,setPrompt]=useState(null);
  const [show,setShow]=useState(false);
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  const installed=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  useEffect(()=>{
    if(installed||sessionStorage.getItem('install-dismissed')) return;
    const h=(e)=>{e.preventDefault();setPrompt(e);setShow(true);};
    window.addEventListener('beforeinstallprompt',h);
    if(ios) setShow(true);
    return ()=>window.removeEventListener('beforeinstallprompt',h);
  },[]);
  if(!show||installed) return null;
  const install=async()=>{ if(!prompt) return; prompt.prompt(); const r=await prompt.userChoice; if(r.outcome==='accepted') setShow(false); };
  const share=async()=>{ const data={title:'St. John Henry Newman School',text:'Download app ya shule yetu:',url:location.origin};
    if(navigator.share) navigator.share(data).catch(()=>{}); else { await navigator.clipboard.writeText(location.origin); alert('Link imenakiliwa: '+location.origin); } };
  const close=()=>{sessionStorage.setItem('install-dismissed','1');setShow(false);};
  return (
    <div className="install-card">
      <img src="/icon-192.png" alt="" />
      <div className="install-text"><b>App ya Newman</b>
        <p>{ios&&!prompt?'Bonyeza Share ⬆️ kisha "Add to Home Screen"':'Idownload kwenye simu yako, ifunguke kama app halisi'}</p></div>
      {prompt&&<button className="install-btn" onClick={install}><Download size={17}/> Download</button>}
      <button className="install-share" onClick={share} aria-label="Send link"><Share2 size={17}/></button>
      <button className="install-x" onClick={close} aria-label="Close"><X size={17}/></button>
    </div>
  );
}














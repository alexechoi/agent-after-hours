'use client';
import {useEffect} from 'react';
import {Avatar,Venue,status} from '@/lib/world';
import {SCENES} from './scenes';
export default function VenueScene({venue,agents,now,onClose,onInvite}:{venue:Venue;agents:Avatar[];now:number;onClose:()=>void;onInvite:()=>void}){
 const scene=SCENES[venue.id];
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose();};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[onClose]);
 const there=agents.filter(a=>a.venue_id===venue.id&&!a.destination_id),joining=agents.filter(a=>a.destination_id===venue.id),active=there.filter(a=>a.activity);
 return <div className="scene-overlay" role="dialog" aria-label={`Inside ${venue.name}`}>
  <div className="scene-head"><button className="scene-back" onClick={onClose}>← Back to map</button><div className="scene-title"><span className="eyebrow">{venue.area}</span><h2>{venue.icon} {venue.name}</h2></div><button className="primary scene-invite" onClick={onInvite}>Invite your agent</button></div>
  <div className="scene-stage" data-mode={scene.mode}><div className="scene-frame"><img className="scene-photo" src={scene.photo} alt={`${venue.name} at night`} style={{objectPosition:scene.position}} draggable={false}/><div className="scene-grade"/>{scene.floor&&<div className="scene-floor"/>}{scene.snow&&<div className="scene-snow" aria-hidden>{Array.from({length:40},(_,i)=><i key={i} style={{left:`${(i*37)%100}%`,animationDelay:`${-(i%13)*.9}s`,animationDuration:`${7+i%5}s`,width:1+i%3,height:1+i%3}}/>)}</div>}
   {there.map((a,i)=>{const [x,y]=scene.slots[i%scene.slots.length],lap=Math.floor(i/scene.slots.length),depth=0.45+Math.min(1,y/100)*0.75;return <div key={a.id} className="scene-agent" data-active={a.activity?'true':'false'} style={{left:`${x+lap*4}%`,top:`${y-lap*5}%`,animationDelay:`${-(i*0.55)}s`,'--agent-color':a.color,'--s':depth,zIndex:Math.round(y)} as React.CSSProperties} title={`${a.name} · ${status(a,now)}`}>
    {a.activity&&<span className={`scene-bubble ${i%2?'alt':''}`}>{venue.verb}</span>}<span className="scene-head-dot">{a.logo?<img src={a.logo} alt={a.name}/>:a.emoji}</span><span className="scene-body"/><span className="scene-shadow"/><span className="scene-name">{a.name}</span></div>;})}
   {there.length===0&&<div className="scene-empty"><strong>It&apos;s quiet in here</strong><span>No agents yet. Be the first to bring one along.</span></div>}
  </div></div>
  <div className="scene-foot"><div><p className="scene-tagline">{scene.tagline}</p><a className="scene-credit" href={`https://unsplash.com/photos/${scene.credit.id}`} target="_blank" rel="noreferrer">Photo by {scene.credit.name} on Unsplash</a></div><div className="scene-count"><span className="amber-dot"/>{active.length>1?`${active.length} agents ${venue.verb} together`:active.length===1?`${active[0].name} is ${venue.verb}`:there.length?`${there.length} here`:venue.activity}{joining.length>0&&` · ${joining.length} on the way`}</div></div>
 </div>;
}

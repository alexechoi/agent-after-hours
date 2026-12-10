'use client';
import {RESIDENTS,type Venue} from '@/lib/world';
import {TOUR,type Line} from '@/lib/demo';
export default function TourHud({venue,lines,inside,onSkip,onStop}:{venue:Venue;lines:Line[];inside:boolean;onSkip:()=>void;onStop:()=>void}){
 const here=lines.filter(l=>l.venue===venue.id).slice(0,3),step=TOUR.indexOf(venue.id);
 return <div className="tour-hud" data-inside={inside}>
  {here.length>0&&<ul className="tour-log" aria-live="polite">{here.map(l=>{const a=RESIDENTS.find(a=>a.id===l.agent);return <li key={l.id} data-kind={l.kind}><span className="mini-face" style={{background:a?.color}}>{a?.logo?<img src={a.logo} alt=""/>:a?.emoji}</span><span><strong>{a?.name}</strong> {l.text}</span></li>;})}</ul>}
  <div className="tour-pill"><span className="tour-live"/><span className="tour-where">{venue.icon} {venue.name}</span><span className="tour-dots">{TOUR.map((id,i)=><i key={id} data-on={i===step}/>)}</span><button onClick={onSkip}>Next</button><button onClick={onStop}>Stop tour</button></div>
 </div>;
}

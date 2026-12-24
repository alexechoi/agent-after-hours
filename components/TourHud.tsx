'use client';
import type {Avatar,Venue} from '@/lib/world';
import VenueChat from './VenueChat';
import {TOUR,type Line} from '@/lib/demo';
export default function TourHud({venue,lines,agents,inside,onSkip,onStop}:{venue:Venue;lines:Line[];agents:Avatar[];inside:boolean;onSkip:()=>void;onStop:()=>void}){
 const step=TOUR.indexOf(venue.id);
 return <div className="tour-hud" data-inside={inside}>
  <VenueChat lines={lines} venue={venue.id} agents={agents}/>
  <div className="tour-pill"><span className="tour-live"/><span className="tour-where">{venue.icon} {venue.name}</span><span className="tour-dots">{TOUR.map((id,i)=><i key={id} data-on={i===step}/>)}</span><button onClick={onSkip}>Next</button><button onClick={onStop}>Stop tour</button></div>
 </div>;
}

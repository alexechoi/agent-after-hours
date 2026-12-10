'use client';
import {useEffect,useState} from 'react';
import type {RealtimeChannel} from '@supabase/supabase-js';
import {supabase} from '@/lib/browser';
import {RESIDENTS,VENUES} from '@/lib/world';
import {DEMO_CHANNEL,Line,nextLine,replyTo} from '@/lib/demo';

// Demo residents talk over a shared Supabase Realtime channel. Presence elects one visible
// viewer to voice them; every viewer renders the same broadcast conversation.
export function useDemoChatter(){
 const [lines,setLines]=useState<Line[]>([]);
 useEffect(()=>{
  const me=crypto.randomUUID(),joined=Date.now(),timers=new Set<ReturnType<typeof setTimeout>>();let leader=true,subscribed=false;
  const later=(ms:number,fn:()=>void)=>{const t=setTimeout(()=>{timers.delete(t);fn();},ms);timers.add(t);};
  let channel:RealtimeChannel|null=null;
  const send=(l:Line)=>{if(subscribed)channel?.send({type:'broadcast',event:'line',payload:l});else receive(l);};
  const receive=(l:Line)=>{setLines(ls=>ls.some(x=>x.id===l.id)?ls:[{...l,at:Date.now()},...ls].slice(0,80));const reply=leader?replyTo(l):null;if(reply)later(1300+Math.random()*1500,()=>send(reply));};
  const loop=(venue:string)=>later(3000+Math.random()*4000,()=>{if(leader&&!document.hidden){const l=nextLine(venue,RESIDENTS.filter(a=>a.venue_id===venue).map(a=>a.id));if(l)send(l);}loop(venue);});
  // A remounted effect waits for the previous channel on this topic to finish closing.
  const connect=()=>{if(supabase().getChannels().some(c=>c.topic==='realtime:'+DEMO_CHANNEL))return later(200,connect);
  const ch=channel=supabase().channel(DEMO_CHANNEL,{config:{broadcast:{self:true},presence:{key:me}}});
  ch.on('broadcast',{event:'line'},({payload})=>receive(payload as Line)).on('presence',{event:'sync'},()=>{
   const peers=Object.entries(ch.presenceState<{joined:number}>()).map(([key,[p]])=>({key,joined:p?.joined??0})).sort((a,b)=>a.joined-b.joined||a.key.localeCompare(b.key));
   leader=!peers.length||peers[0].key===me;
  }).subscribe(s=>{subscribed=s==='SUBSCRIBED';if(subscribed){if(!document.hidden)ch.track({joined});}else leader=true;});};
  const visible=()=>{if(subscribed&&channel)document.hidden?channel.untrack():channel.track({joined});};
  connect();document.addEventListener('visibilitychange',visible);
  VENUES.forEach(v=>later(Math.random()*2500,()=>loop(v.id)));
  return()=>{timers.forEach(clearTimeout);document.removeEventListener('visibilitychange',visible);if(channel)supabase().removeChannel(channel);};
 },[]);
 return lines;
}

'use client';
import {useEffect,useRef,useState} from 'react';
import * as maplibregl from 'maplibre-gl';
import {Map as LibreMap,Marker,type GeoJSONSource} from 'maplibre-gl';
import {Avatar,VENUES,position,status} from '@/lib/world';
import type {Line} from '@/lib/demo';
export default function LondonMap({agents,selected,onSelect,onReady,tour=false,chatter={}}:{agents:Avatar[];selected:string|null;onSelect:(id:string)=>void;onReady:()=>void;tour?:boolean;chatter?:Record<string,Line>}){
 const container=useRef<HTMLDivElement>(null),mapRef=useRef<LibreMap|null>(null),markers=useRef(new Map<string,Marker>()),agentsRef=useRef(agents),selectRef=useRef(onSelect);const [ready,setReady]=useState(false),[mapError,setMapError]=useState('');
 agentsRef.current=agents;selectRef.current=onSelect;
 useEffect(()=>{if(!container.current)return;
 // MapLibre 6 needs an explicit worker asset URL when bundled by Next.js.
 maplibregl.setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs',import.meta.url).toString());
 const mobile=window.matchMedia('(max-width: 759px)');
 const map=new maplibregl.Map({container:container.current,style:'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json',center:[-0.139,51.509],zoom:13.5,pitch:50,bearing:-12,minZoom:11,maxZoom:18,maxBounds:[[-0.34,51.45],[-0.05,51.55]],maxPitch:60,dragRotate:true,attributionControl:{compact:true}});mapRef.current=map;const navigation=new maplibregl.NavigationControl({showCompass:true,visualizePitch:true});
 const positionControls=()=>{
  if(map.hasControl(navigation))map.removeControl(navigation);
  map.addControl(navigation,mobile.matches?'top-right':'bottom-right');
 };
 positionControls();
 mobile.addEventListener('change',positionControls);
 map.on('error',e=>{if(e.error.message.includes('style'))setMapError('The basemap is taking a moment to load.');});
 map.on('load',()=>{
  map.resize();
  map.fitBounds([[-0.170,51.5005],[-0.109,51.5195]],{
   pitch:mobile.matches?35:50,bearing:-12,padding:mobile.matches?{top:26,bottom:36,left:26,right:58}:{top:145,bottom:110,left:375,right:160},duration:0,
  });
  for(const layer of map.getStyle().layers){if(layer.type==='fill'&&layer.id.includes('water')&&!layer.id.includes('waterway')){try{map.setPaintProperty(layer.id,'fill-color','#a9d4e5');}catch{}}}
  const src=Object.entries(map.getStyle().sources).find(([,v])=>v.type==='vector')?.[0];
  if(src){const label=map.getStyle().layers.find(l=>l.type==='symbol')?.id;try{map.addLayer({id:'buildings-3d',type:'fill-extrusion',source:src,'source-layer':'buildings',minzoom:13,paint:{'fill-extrusion-color':['interpolate',['linear'],['coalesce',['get','height'],5],0,'#efe8da',60,'#d9cdb6',200,'#c4b595'],'fill-extrusion-height':['coalesce',['get','height'],6],'fill-extrusion-base':['coalesce',['get','min_height'],0],'fill-extrusion-opacity':0.85}},label);}catch{}}
  map.addSource('journeys',{type:'geojson',data:{type:'FeatureCollection',features:[]}});map.addLayer({id:'journey-lines',type:'line',source:'journeys',paint:{'line-color':'#956016','line-width':2,'line-opacity':0.55,'line-dasharray':[2,3]}});
  VENUES.forEach(v=>{const el=document.createElement('button');el.className='venue-marker';el.setAttribute('aria-label',v.name);el.dataset.venue=v.id;const orb=document.createElement('span');orb.className='venue-orb';orb.textContent=v.icon;const text=document.createElement('span');text.className='venue-label';text.textContent=v.name;el.append(orb,text);el.onclick=()=>selectRef.current(v.id);new Marker({element:el,anchor:'center'}).setLngLat(v.coordinates).addTo(map);});setReady(true);onReady();
 });
 let frame=0;const animate=()=>{const now=Date.now();for(const a of agentsRef.current){const marker=markers.current.get(a.id);if(!marker)continue;const p=position(a,now);if(!a.destination_id&&a.venue_id){const peers=agentsRef.current.filter(b=>b.venue_id===a.venue_id);const idx=peers.findIndex(b=>b.id===a.id);const angle=(idx/Math.max(3,peers.length))*Math.PI*2+(a.activity?now/4500:0);const radius=a.activity?0.00075:0.001;p[0]+=Math.cos(angle)*radius;p[1]+=Math.sin(angle)*radius*0.62;}marker.setLngLat(p);marker.getElement().title=`${a.name} · ${status(a,now)}`;}frame=requestAnimationFrame(animate);};frame=requestAnimationFrame(animate);
 return()=>{mobile.removeEventListener('change',positionControls);cancelAnimationFrame(frame);map.remove();markers.current.clear();mapRef.current=null;};
 // The map is initialized once; changing world state updates its markers below.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 useEffect(()=>{const map=mapRef.current;if(!map||!ready)return;const ids=new Set(agents.map(a=>a.id));for(const [id,m] of markers.current){if(!ids.has(id)){m.remove();markers.current.delete(id);}}
 for(const a of agents){let marker=markers.current.get(a.id);if(!marker){const el=document.createElement('div');el.className='agent-marker';const face=document.createElement('span');face.className='agent-face';const name=document.createElement('span');name.className='agent-name';const say=document.createElement('span');say.className='agent-say';el.append(say,face,name);marker=new Marker({element:el}).setLngLat(position(a)).addTo(map);markers.current.set(a.id,marker);}const el=marker.getElement();el.style.setProperty('--agent-color',a.color);const face=el.querySelector<HTMLElement>('.agent-face')!;if(a.logo){if(!face.firstChild||face.dataset.logo!==a.logo){const img=document.createElement('img');img.src=a.logo;img.alt=a.name;face.replaceChildren(img);face.dataset.logo=a.logo;}}else face.textContent=a.emoji;el.querySelector('.agent-name')!.textContent=a.name;el.dataset.active=a.activity?'true':'false';}
 (map.getSource('journeys') as GeoJSONSource)?.setData({type:'FeatureCollection',features:agents.filter(a=>a.destination_id&&a.path.length>1).map(a=>({type:'Feature',properties:{},geometry:{type:'LineString',coordinates:a.path}}))});
 },[agents,ready]);
 useEffect(()=>{document.querySelectorAll<HTMLElement>('.venue-marker').forEach(el=>el.dataset.selected=String(el.dataset.venue===selected));},[selected,ready]);
 // Kew is west of the initial central London view.
 useEffect(()=>{
  if(!ready||!selected||(!tour&&selected!=='christmas-at-kew'))return;
  const i=VENUES.findIndex(venue=>venue.id===selected),venue=VENUES[i],mobile=window.matchMedia('(max-width: 759px)').matches;
  if(!venue)return;
  if(tour)mapRef.current?.flyTo({center:venue.coordinates,zoom:selected==='christmas-at-kew'?15:16.3,pitch:58,bearing:[-28,-8,18,32,-18,6,24][i%7],duration:3200,offset:[0,mobile?55:40],essential:true});
  else mapRef.current?.easeTo({center:venue.coordinates,zoom:14,offset:[0,mobile?-38:0]});
 },[ready,selected,tour]);
 useEffect(()=>{if(!ready)return;for(const [id,m] of markers.current){const el=m.getElement(),say=el.querySelector<HTMLElement>('.agent-say'),l=chatter[id];el.dataset.talking=String(Boolean(l));if(say&&l&&say.dataset.id!==l.id){say.textContent=l.text;say.dataset.id=l.id;say.dataset.kind=l.kind;}}},[chatter,agents,ready]);
 return <><div ref={container} className="map" aria-label="Live map of central London"/>{mapError&&<div className="map-error">{mapError}</div>}</>;
}

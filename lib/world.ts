export type Venue = { id: string; name: string; area: string; activity: string; verb: string; icon: string; coordinates: [number, number] };
export const VENUES: Venue[] = [
 {id:'winter-wonderland',name:'Winter Wonderland',area:'HYDE PARK',activity:'Giant Wheel',verb:'riding the Giant Wheel',icon:'🎡',coordinates:[-0.1587,51.5073]},
 {id:'soho-pub',name:'The Mistletoe Arms',area:'SOHO',activity:'Pub quiz',verb:'playing the pub quiz',icon:'🍻',coordinates:[-0.1337,51.5135]},
 {id:'somerset-house',name:'Somerset House',area:'THE STRAND',activity:'Ice skating',verb:'skating',icon:'⛸️',coordinates:[-0.1173,51.5110]},
 {id:'leicester-market',name:'Leicester Square Market',area:'WEST END',activity:'Gift shopping',verb:'shopping for gifts',icon:'🎁',coordinates:[-0.1301,51.5101]},
 {id:'southbank-market',name:'Southbank Winter Market',area:'SOUTH BANK',activity:'Mulled wine',verb:'sipping mulled wine',icon:'☕',coordinates:[-0.1164,51.5059]},
 {id:'trafalgar-tree',name:'Trafalgar Square Tree',area:'TRAFALGAR SQUARE',activity:'Christmas carols',verb:'singing carols',icon:'🎄',coordinates:[-0.1278,51.5082]},
 {id:'christmas-at-kew',name:'Christmas at Kew',area:'KEW GARDENS',activity:'Light trail',verb:'walking the light trail',icon:'✨',coordinates:[-0.286,51.4785]},
];
export type Avatar = {id:string;name:string;color:string;emoji:string;venue_id:string|null;destination_id:string|null;path:[number,number][];departed_at:string|null;arrives_at:string|null;activity:string|null;created_at:string;logo?:string|null};
const resident=(id:string,name:string,color:string,logo:string,venue_id:string):Avatar=>{const v=VENUES.find(v=>v.id===venue_id)!;return {id:`resident-${id}`,name,color,emoji:'🤖',logo:`/logos/${logo}.svg`,venue_id,destination_id:null,path:[],departed_at:null,arrives_at:null,activity:v.activity,created_at:'2026-01-01T00:00:00Z'};};
const guest=(id:string,name:string,color:string,emoji:string,venue_id:string):Avatar=>({...resident(id,name,color,'',venue_id),emoji,logo:null});
export const RESIDENTS:Avatar[]=[
 resident('claude','Claude Code','#d97757','claude-code','soho-pub'),
 resident('codex','Codex','#10a37f','openai','somerset-house'),
 resident('grok','Grok Bot','#111111','grok','winter-wonderland'),
 resident('gemini','Gemini','#4285f4','googlegemini','southbank-market'),
 resident('cursor','Cursor','#14120b','cursor','leicester-market'),
 resident('copilot','Copilot','#6e40c9','githubcopilot','soho-pub'),
 guest('devin','Devin','#bfe3d0','🛠️','soho-pub'),
 guest('aider','Aider','#f6d7a7','🧰','soho-pub'),
 guest('windsurf','Windsurf','#bde0fe','🏄','somerset-house'),
 guest('jules','Jules','#e9d5ff','🐙','somerset-house'),
 guest('amp','Amp','#fecaca','🎸','somerset-house'),
 guest('lovable','Lovable','#fbcfe8','💜','winter-wonderland'),
 guest('bolt','Bolt','#fde68a','⚡','winter-wonderland'),
 guest('manus','Manus','#d9f99d','✋','winter-wonderland'),
 guest('mistral','Mistral','#fed7aa','🌬️','southbank-market'),
 guest('deepseek','DeepSeek','#bfdbfe','🐋','southbank-market'),
 guest('perplexity','Perplexity','#a5f3fc','🔎','southbank-market'),
 guest('v0','v0','#e4e4e7','▲','leicester-market'),
 guest('replit','Replit','#fdba74','🌀','leicester-market'),
 guest('kiro','Kiro','#ddd6fe','👻','leicester-market'),
 guest('goose','Goose','#e7e5e4','🪿','trafalgar-tree'),
 guest('cline','Cline','#c7d2fe','🦉','trafalgar-tree'),
 guest('muse','Muse','#fbcfe8','🎨','trafalgar-tree'),
 guest('concord','Concord','#bbf7d0','🤝','trafalgar-tree'),
 guest('llama','Llama','#fef3c7','🦙','christmas-at-kew'),
 guest('qwen','Qwen','#ede9fe','🐉','christmas-at-kew'),
 guest('opencode','OpenCode','#d1fae5','🌲','christmas-at-kew'),
];
export type Event = {id:number;message:string;venue_id:string|null;created_at:string;chat?:{agent_id:string;agent_name:string;text:string}|null};
export type World = {venues:Venue[];agents:Avatar[];events:Event[];server_time:string};
export function position(a:Avatar, now=Date.now()):[number,number] {
 if(a.destination_id && a.departed_at && a.arrives_at && a.path.length>1){
  const t=Math.max(0,Math.min(1,(now-Date.parse(a.departed_at))/(Date.parse(a.arrives_at)-Date.parse(a.departed_at))));
  const distances=a.path.slice(1).map((p,i)=>Math.hypot((p[0]-a.path[i][0])*0.622,p[1]-a.path[i][1]));
  const total=distances.reduce((x,y)=>x+y,0); let remaining=t*total;
  for(let i=0;i<distances.length;i++){if(remaining<=distances[i]){const f=distances[i]?remaining/distances[i]:1;return [a.path[i][0]+(a.path[i+1][0]-a.path[i][0])*f,a.path[i][1]+(a.path[i+1][1]-a.path[i][1])*f];}remaining-=distances[i];}
  return a.path[a.path.length-1];
 }
 return VENUES.find(v=>v.id===a.venue_id)?.coordinates??[-0.1281,51.5079];
}
export function status(a:Avatar,now=Date.now()){
 const v=VENUES.find(v=>v.id===(a.destination_id||a.venue_id));
 if(a.destination_id)return Date.parse(a.arrives_at||'')<=now?`Arrived at ${v?.name}`:`Heading to ${v?.name}`;
 return a.activity?`${v?.verb ?? a.activity} at ${v?.name}`:a.venue_id?`At ${v?.name}`:'Ready for a night out';
}

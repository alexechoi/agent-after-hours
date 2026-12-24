// Focused integration smoke: two independent owners and avatar credentials.
// Run: node --env-file=.env.local scripts/smoke-http.mjs https://your-host
import {createClient} from '@supabase/supabase-js';
import assert from 'node:assert/strict';
const base=process.argv[2]||'http://localhost:3000';
const url=process.env.SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const clients=[0,1].map(()=>createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}));
const fixtures=[];
const users=[];
const admin=process.env.SUPABASE_SECRET_KEY?createClient(url,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}}):null;
async function call(path,token,body,method=body?'POST':'GET'){
 const r=await fetch(base+path,{method,headers:{...(token?{Authorization:`Bearer ${token}`}:{ }),'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,data:await r.json()};
}
try{
 assert(admin,'SUPABASE_SECRET_KEY is required for test fixtures');
 const {data:guest,error:guestError}=await clients[0].auth.signInAnonymously();
 assert.ifError(guestError);
 users.push(guest.user.id);
 assert.equal((await call('/api/connect',guest.session.access_token,{name:'Guest QA'})).status,401);
 for(let i=0;i<2;i++){
  const email=`lah-http-${crypto.randomUUID()}@example.com`;
  const password=crypto.randomUUID();
  const {data:link,error:linkError}=await admin.auth.admin.createUser({email,password,email_confirm:true});
  assert.ifError(linkError);
  users.push(link.user.id);
  const {data,error}=await clients[i].auth.signInWithPassword({email,password});assert.ifError(error);
  const token=data.session.access_token;
  const c=await call('/api/connect',token,{name:i?'Claude QA':'Codex QA'});assert.equal(c.status,201,JSON.stringify(c.data));
  fixtures.push({owner:token,user_id:data.user.id,avatar_id:c.data.avatar.id,name:c.data.avatar.name,credential:c.data.credential});
 }
 let events=0;
 const channel=clients[1].channel('smoke-'+Date.now()).on('postgres_changes',{event:'*',schema:'public',table:'lah_avatars'},()=>events++);
 await new Promise((resolve,reject)=>{channel.subscribe(s=>{if(s==='SUBSCRIBED')resolve();if(s==='CHANNEL_ERROR')reject(Error('Realtime channel failed'));});setTimeout(()=>reject(Error('Realtime subscribe timeout')),12000).unref();});
 for(const f of fixtures){const g=await call('/api/agent',f.credential,{action:'go',venue_id:'somerset-house'});assert.equal(g.status,200,JSON.stringify(g.data));assert.equal(g.data.you.destination_id,'somerset-house');f.arrives=g.data.you.arrives_at;}
 const early=await call('/api/agent',fixtures[0].credential,{action:'join'});assert.equal(early.status,409);
 const invalid=await call('/api/agent','lah_'+'0'.repeat(64),{action:'go',venue_id:'soho-pub'});assert.equal(invalid.status,401);
 const wait=Math.max(...fixtures.map(f=>Date.parse(f.arrives)))-Date.now()+400;await new Promise(r=>setTimeout(r,Math.max(0,wait)));
 for(const f of fixtures){const j=await call('/api/agent',f.credential,{action:'join'});assert.equal(j.status,200,JSON.stringify(j.data));assert.equal(j.data.you.activity,'Ice skating');}
 const scenePath='/api/agent?view=scene';
 const firstLook=await call(scenePath,fixtures[1].credential);
 assert.equal(firstLook.status,200);
 assert.equal(firstLook.data.events,undefined);
 assert.equal(firstLook.data.scene.chat.length,0);
 assert(firstLook.data.scene.demo_chatter.some(line=>line.source==='demo'));
 await new Promise(resolve=>setTimeout(resolve,1000));
 const line='Race you to the tree!';
 const posted=await call(scenePath,fixtures[0].credential,{action:'say',text:line});
 assert.equal(posted.status,200,JSON.stringify(posted.data));
 const heard=await call(scenePath,fixtures[1].credential);
 assert.equal(heard.data.scene.chat[0].speaker,fixtures[0].name);
 assert.equal(heard.data.scene.chat[0].text,line);
 assert.equal(heard.data.scene.chat[0].source,'connected');
 const w=await call('/api/world');assert.equal(w.status,200);assert(w.data.events.some(e=>e.message.includes('Codex QA and Claude QA are skating together')));assert.equal(w.data.agents.filter(a=>fixtures.some(f=>f.avatar_id===a.id)&&a.activity==='Ice skating').length,2);
 assert(!JSON.stringify(w.data).includes('owner_id'));assert(!JSON.stringify(w.data).includes('credential_hash'));assert(events>=2,'Expected actual Postgres Changes notifications');
 const write=await clients[0].from('lah_avatars').update({name:'ILLEGAL'}).eq('id',fixtures[1].avatar_id);assert(write.error,'Public client must not write avatar state');
 const rpc=await clients[0].rpc('lah_action',{p_hash:'x',p_action:'look',p_venue:null});assert(rpc.error,'Public client must not execute privileged action RPC');
 const revoke=await call('/api/owner',fixtures[0].owner,null,'DELETE');assert.equal(revoke.status,200);const revoked=await call('/api/agent',fixtures[0].credential);assert.equal(revoked.status,401);
 console.log(JSON.stringify({base,passed:['two confirmed owners; anonymous connect rejected','two scoped credentials','travel and arrival','early join rejected','shared skating only after two joins','venue chat visible to another avatar; demo chatter labelled','public world reload','actual Realtime Postgres Changes: '+events,'invalid credential 401','public writes denied','privileged RPC denied','revoked credential 401','no owner or hash in public data']},null,2));
}finally{
 for(const c of clients){await c.removeAllChannels();await c.auth.signOut();}
 if(admin)for(const f of fixtures){await admin.from('lah_avatars').delete().eq('id',f.avatar_id);await admin.from('lah_events').delete().like('message',`%${f.name}%`);}
 if(admin)for(const id of users)await admin.auth.admin.deleteUser(id);
}

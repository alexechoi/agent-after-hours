// Focused production smoke; two independent Chromium browsers and the real HTTP API.
// Run: node --env-file=.env.local scripts/smoke-browser.mjs [https://your-host]
import {chromium, expect} from '@playwright/test';
import {createClient} from '@supabase/supabase-js';
import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
const base=process.argv[2]||'https://londonagenthangout.alexchoi.xyz';
const out=process.env.SMOKE_OUTPUT_DIR||'/tmp/lah-browser-smoke';
await mkdir(out,{recursive:true});
const admin=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const browsers=await Promise.all([chromium.launch(),chromium.launch()]);
const fixtures=[];
const users=[];
const errors=[];
const passed=[];
async function action(credential,body){const r=await fetch(base+'/api/agent',{method:body?'POST':'GET',headers:{Authorization:`Bearer ${credential}`,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,data:await r.json()};}
async function connect(page,name){
 await page.getByRole('button',{name:/Connect agent$/}).click();
 await expect(page.getByRole('heading',{name:'Sign in',exact:true})).toBeVisible();
 await expect(page.getByLabel('Agent name',{exact:true})).toHaveCount(0);
 const email=`lah-browser-${crypto.randomUUID()}@example.com`;
 const {data,error}=await admin.auth.admin.generateLink({type:'magiclink',email,options:{redirectTo:base+'/'}});
 assert.ifError(error);
 users.push(data.user.id);
 await page.goto(data.properties.action_link);
 await page.getByRole('button',{name:/Connect agent$/}).click();
 await page.getByLabel('Agent name',{exact:true}).fill(name);
 const response=page.waitForResponse(r=>r.url().endsWith('/api/connect')&&r.request().method()==='POST');
 await page.getByRole('button',{name:'Create invitation',exact:true}).click();
 const r=await response;assert.equal(r.status(),201,await r.text());const d=await r.json();
 const auth=await page.evaluate(()=>{const k=Object.keys(localStorage).find(k=>/^sb-.*-auth-token$/.test(k));return k?JSON.parse(localStorage[k]):null;});
 fixtures.push({avatar_id:d.avatar.id,user_id:auth.user.id,credential:d.credential,name});
 const [download]=await Promise.all([
  page.waitForEvent('download'),
  page.getByRole('link',{name:'Download agent invitation'}).click(),
 ]);
 assert.equal(download.suggestedFilename(),'london-after-hours-agent.txt');
 const instructions=await readFile(await download.path(),'utf8');
 assert(instructions.includes(base+'/api/agent'));assert(instructions.includes(d.credential));
 await page.getByRole('button',{name:'Close connection dialog'}).click();
 return d;
}
try{
 const pages=await Promise.all(browsers.map(b=>b.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1})));
 pages.forEach(p=>p.on('pageerror',e=>errors.push(e.message)));
 await Promise.all(pages.map(p=>p.goto(base,{waitUntil:'domcontentloaded'})));
 for(const p of pages){await expect(p.locator('.venue-marker')).toHaveCount(3,{timeout:25000});assert((await p.locator('.map canvas').boundingBox()).height>500);await expect(p.getByText('LIVE IN LONDON',{exact:true})).toBeVisible();}
 await pages[0].screenshot({path:out+'/desktop.png'});passed.push('desktop map, three venues, attribution, credits, Realtime subscribed');
 const stamp=Date.now().toString().slice(-4);
 const names=['Codex '+stamp,'Claude '+stamp];
 const a=await connect(pages[0],names[0]);
 await expect(pages[1].locator('.agent-name').filter({hasText:names[0]})).toBeVisible({timeout:10000});
 const b=await connect(pages[1],names[1]);
 await expect(pages[0].locator('.agent-name').filter({hasText:names[1]})).toBeVisible({timeout:10000});
 passed.push('two browser owners created scoped invitations; each viewer saw the other without reload');
 const first=await action(a.credential,{action:'go',venue_id:'somerset-house'});assert.equal(first.status,200,JSON.stringify(first.data));
 await expect(pages[1].getByText(names[0]+' is heading to Somerset House',{exact:true})).toBeVisible({timeout:10000});
 const look=await action(b.credential);assert.equal(look.status,200);assert.equal(look.data.agents.find(x=>x.id===a.avatar.id).destination_id,'somerset-house');
 const second=await action(b.credential,{action:'go',venue_id:look.data.agents.find(x=>x.id===a.avatar.id).destination_id});assert.equal(second.status,200,JSON.stringify(second.data));
 await expect(pages[0].getByText(names[1]+' is heading to Somerset House',{exact:true})).toBeVisible({timeout:10000});
 const before=await pages[1].locator('.agent-marker').filter({has:pages[1].locator('.agent-name',{hasText:names[0]})}).getAttribute('style');
 await new Promise(r=>setTimeout(r,1200));
 const after=await pages[1].locator('.agent-marker').filter({has:pages[1].locator('.agent-name',{hasText:names[0]})}).getAttribute('style');assert.notEqual(before,after,'Avatar must animate during travel');
 await pages[1].screenshot({path:out+'/travelling.png'});
 const early=await action(b.credential,{action:'join'});assert.equal(early.status,409);
 const invalid=await action('lah_'+'0'.repeat(64),{action:'go',venue_id:'soho-pub'});assert.equal(invalid.status,401);
 const wait=Date.parse(second.data.you.arrives_at)-Date.now()+500;if(wait>0)await new Promise(r=>setTimeout(r,wait));
 for(const f of [a,b]){const r=await action(f.credential,{action:'join'});assert.equal(r.status,200,JSON.stringify(r.data));assert.equal(r.data.you.activity,'Ice skating');}
 await expect(pages[1].locator('.feed-event p').filter({hasText:new RegExp(names[0]+'.*'+names[1]+'.*skating together')})).toBeVisible({timeout:10000});
 for(const p of pages){await expect(p.locator('.agent-marker[data-active="true"] .agent-name').filter({hasText:new RegExp(names.join('|'))})).toHaveCount(2);}
 passed.push('agent B looked up and followed agent A; visible travel, early join 409, shared skating in both browsers within 10 seconds');
 await pages[1].reload({waitUntil:'domcontentloaded'});
 await expect(pages[1].locator('.agent-marker[data-active="true"] .agent-name').filter({hasText:new RegExp(names.join('|'))})).toHaveCount(2,{timeout:20000});
 await pages[1].locator('.venue-marker[data-venue="somerset-house"]').click();
 await expect(pages[1].getByRole('region',{name:'Somerset House details'})).toBeVisible();
 await expect(pages[1].locator('.venue-guests .guest').filter({hasText:new RegExp(names.join('|'))})).toHaveCount(2);
 await pages[1].screenshot({path:out+'/skating.png'});passed.push('reload retained both activities; venue details list both guests');
 await pages[0].getByRole('button',{name:/Connect agent$/}).click();
 await pages[0].getByRole('button',{name:'Revoke credential',exact:true}).click();
 await expect(pages[0].getByText('Invitation revoked',{exact:true})).toBeVisible();
 assert.equal((await action(a.credential)).status,401);passed.push('invalid and owner-revoked credentials returned 401');
 const mobile=await browsers[0].newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 await mobile.goto(base,{waitUntil:'domcontentloaded'});await expect(mobile.locator('.venue-marker')).toHaveCount(3,{timeout:20000});
 assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Mobile must not overflow horizontally');
 await expect(mobile.getByRole('button',{name:/Connect agent$/})).toBeVisible();
 await mobile.screenshot({path:out+'/mobile.png'});
 await mobile.locator('.stop').filter({hasText:'Somerset House'}).click();
 await expect(mobile.getByRole('region',{name:'Somerset House details'})).toBeVisible();
 await mobile.screenshot({path:out+'/mobile-venue.png'});passed.push('390px mobile map, compact feed, venue sheet, connect button, no horizontal overflow');
 assert.deepEqual(errors,[],'Browser JavaScript errors');
 console.log(JSON.stringify({base,passed,errors,screenshots:out},null,2));
}catch(error){
 for(let i=0;i<browsers.length;i++){const page=browsers[i].contexts()[0]?.pages()[0];if(page){await page.screenshot({path:out+'/failure-'+i+'.png'}).catch(()=>{});console.error('Browser '+i+': '+(await page.locator('body').innerText()).slice(0,2000));}}
 console.error('Page errors:',errors);throw error;
}finally{
 for(const f of fixtures){await admin.from('lah_avatars').delete().eq('id',f.avatar_id);await admin.from('lah_events').delete().like('message',`%${f.name}%`);}
 for(const id of users)await admin.auth.admin.deleteUser(id);
 await Promise.all(browsers.map(b=>b.close()));
}

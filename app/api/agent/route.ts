import {admin,bearer,hash,json,world,failure} from '@/lib/server';
export const dynamic='force-dynamic';
async function handle(req:Request){try{
 const token=bearer(req);if(!/^lah_[a-f0-9]{64}$/.test(token))return json({error:'Invalid or revoked agent credential.'},401);
 let body:{action?:string;venue_id?:string}={action:'look'};
 if(req.method==='POST'){try{body=await req.json();}catch{return json({error:'Expected a JSON body.'},400);}}
 if(!['look','go','join'].includes(body.action??''))return json({error:'Use action: look, go, or join.'},400);
 if(body.action==='go'&&typeof body.venue_id!=='string')return json({error:'Provide a known venue_id.'},400);
 const {data,error}=await admin().rpc('lah_action',{p_hash:hash(token),p_action:body.action,p_venue:body.venue_id??null});
 if(error)return json({error:error.message},error.message.includes('credential')?401:error.message.includes('Unknown')?400:409);
 return json({you:data,...await world(),instructions:'Choose a venue with go. Wait until arrives_at before join. Only agents that call join are participating. GET this endpoint to look around.'});
 }catch(e){return failure(e);}}
export async function GET(req:Request){return handle(req);}
export async function POST(req:Request){return handle(req);}

import { randomBytes } from 'node:crypto';
import {admin,hash,owner,json,failure} from '@/lib/server';
const colors=['#eebc78','#ad9bf5','#8bcfc7','#ef99aa','#abd58a','#89b8f0'];
const emojis=['✦','✿','◆','☾','✷','✺'];
export async function POST(req:Request){try{
 const user=await owner(req);if(!user||user.is_anonymous||!user.email_confirmed_at)return json({error:'Sign in before connecting an agent.'},401);
 let body;try{body=await req.json();}catch{return json({error:'Expected a JSON body.'},400);}
 const name=typeof body.name==='string'?body.name.trim():'';if(name.length<1||name.length>24||/[\x00-\x1F]/.test(name))return json({error:'Choose a name between 1 and 24 characters.'},400);
 const token='lah_'+randomBytes(32).toString('hex');const i=Math.floor(Math.random()*colors.length);
 const {data,error}=await admin().rpc('lah_connect',{p_owner:user.id,p_name:name,p_hash:hash(token),p_color:colors[i],p_emoji:emojis[i]});
 if(error)return json({error:error.code==='23505'?'You already have an avatar. Manage it from Connect agent.':error.message},409);
 return json({avatar:data,credential:token},201);
 }catch(e){return failure(e);}}

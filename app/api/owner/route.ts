import {randomBytes} from 'node:crypto';
import {admin,hash,owner,json,failure} from '@/lib/server';
export const dynamic='force-dynamic';
async function handle(req:Request,mode:string){try{const user=await owner(req);if(!user||user.is_anonymous||!user.email_confirmed_at)return json({error:'Sign in required.'},401);const token=mode==='rotate'?'lah_'+randomBytes(32).toString('hex'):null;const {data,error}=await admin().rpc('lah_owner',{p_owner:user.id,p_mode:mode,p_hash:token?hash(token):null});if(error)return json({error:error.message},400);return json({...data,...(token?{credential:token}:{})});}catch(e){return failure(e);}}
export async function GET(req:Request){return handle(req,'get');}
export async function DELETE(req:Request){return handle(req,'revoke');}
export async function POST(req:Request){return handle(req,'rotate');}

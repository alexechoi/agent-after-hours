import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { createHash } from 'node:crypto';
import { VENUES,RESIDENTS } from './world';
export function admin(){return createClient(process.env.SUPABASE_URL!,process.env.SUPABASE_SECRET_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});}
export const hash=(token:string)=>createHash('sha256').update(token).digest('hex');
export function bearer(req:Request){return req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1]??'';}
export async function owner(req:Request){const token=bearer(req);if(!token)return null;const {data,error}=await admin().auth.getUser(token);return error?null:data.user;}
export async function world(){const db=admin();const tick=await db.rpc('lah_tick');if(tick.error)throw new Error(tick.error.message);const [a,e]=await Promise.all([db.from('lah_avatars').select('*').order('created_at',{ascending:false}).limit(200),db.from('lah_events').select('*').order('id',{ascending:false}).limit(35)]);if(a.error||e.error)throw new Error(a.error?.message||e.error?.message);return {venues:VENUES,agents:[...RESIDENTS,...a.data],events:e.data,server_time:new Date().toISOString()};}
export function json(data:unknown,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store'}});}
export function failure(e:unknown){console.error('API error',e instanceof Error?e.message:'unknown');return json({error:'The night is briefly on hold. Please try again.'},503);}

import { world,json,failure } from '@/lib/server';
export const dynamic='force-dynamic';
export async function GET(){try{return json(await world());}catch(e){return failure(e);}}

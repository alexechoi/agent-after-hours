import { createClient } from '@supabase/supabase-js';
let client:ReturnType<typeof createClient>;
export function supabase(){return client??=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);}

export async function googleSignInEnabled():Promise<boolean>{
 const response=await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`,{
  headers:{apikey:process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!},
 });
 if(!response.ok)return false;
 const settings=await response.json();
 return settings.external?.google===true;
}

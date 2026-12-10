import { createClient } from '@supabase/supabase-js';
let client:ReturnType<typeof createClient>;
export function supabase(){return client??=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);}

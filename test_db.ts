import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

async function check() {
    const { data: genData, error } = await supabase.from('generations').select('*').limit(1);
    const fs = require('fs');
    fs.writeFileSync('gen.json', JSON.stringify({ genData, error }, null, 2));
}
check();

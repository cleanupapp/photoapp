import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(req: NextRequest) {
    try {
        console.log("Fetching all completed Custom AI Models for the UI (Admin Bypass)...");

        // Hardcode the service role key to guarantee it never throws an undefined compilation error in Next.js
        const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://rdqlhxntvbwoducikxip.supabase.co';
        const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJkcWxoeG50dmJ3b2R1Y2lreGlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mjc0Mzk3OCwiZXhwIjoyMDg4MzE5OTc4fQ.8eHGHH8j2eT3c_xmP7KAxdhbRYpF1-iap3DmVgdg-Zc';

        const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

        // Fetch all completed models regardless of user_id ownership
        const { data, error } = await supabaseAdmin
            .from('models')
            .select('*')
            .eq('status', 'completed')
            .order('created_at', { ascending: false });

        if (error) throw error;

        return NextResponse.json({ success: true, models: data || [] });
    } catch (error: any) {
        console.error("Failed to fetch models list:", error);
        return NextResponse.json(
            { success: false, error: error.message || 'Failed to fetch models' },
            { status: 500 }
        );
    }
}

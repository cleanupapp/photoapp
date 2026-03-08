import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    try {
        const supabase = await createClient();

        const authHeader = req.headers.get('authorization');
        let sessionToken = undefined;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            sessionToken = authHeader.split(' ')[1];
        }

        const { data: { user } } = await (sessionToken ? supabase.auth.getUser(sessionToken) : supabase.auth.getUser());

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Fetch user's models, sorted by newest
        const { data: models, error } = await supabase
            .from('models')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        if (error) {
            throw error;
        }

        // No more polling needed, since models are instantly ready
        return NextResponse.json({ models: models || [] });
    } catch (error: any) {
        console.error('Error in /api/models [GET]:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const supabase = await createClient();

        const authHeader = req.headers.get('authorization');
        let sessionToken = undefined;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            sessionToken = authHeader.split(' ')[1];
        }

        const { data: { user } } = await (sessionToken ? supabase.auth.getUser(sessionToken) : supabase.auth.getUser());

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { modelName, triggerWord, imageUrls } = body;

        if (!imageUrls || imageUrls.length === 0) {
            return NextResponse.json({ error: "At least one reference image is required." }, { status: 400 });
        }

        // We only need the best image for a Zero-Shot reference.
        const referenceUrl = imageUrls[0];

        // Instantly save it to the DB as "completed" using safetensors_url to hold the reference image
        const { data, error } = await supabase
            .from('models')
            .insert({
                user_id: user.id,
                model_name: modelName,
                trigger_word: triggerWord || 'face',
                status: 'completed',
                safetensors_url: referenceUrl // Repurposed for Zero-Shot reference
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, model: data });

    } catch (error: any) {
        console.error('Error in /api/models [POST]:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function saveError(error: { code?: string; message: string }) {
  const message = error.code === "PGRST205"
    ? "The caption_saves table is missing. Apply supabase/migrations/20261213_add_caption_saves.sql in the Supabase SQL Editor."
    : error.message;
  return NextResponse.json({ error: message }, { status: 500 });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }

  const { captionId, remove } = await request.json();
  if (!Number.isInteger(captionId)) {
    return NextResponse.json({ error: "Invalid caption ID" }, { status: 400 });
  }

  if (remove === true) {
    const { error } = await supabase
      .from("caption_saves")
      .delete()
      .eq("caption_id", captionId)
      .eq("user_id", user.id);

    if (error) return saveError(error);
    return NextResponse.json({ success: true, saved: false });
  }

  const { error } = await supabase
    .from("caption_saves")
    .upsert(
      { caption_id: captionId, user_id: user.id },
      { onConflict: "caption_id,user_id" }
    );

  if (error) return saveError(error);
  return NextResponse.json({ success: true, saved: true });
}

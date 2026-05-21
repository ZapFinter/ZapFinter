import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    return new Response(challenge, { status: 200 });
  }

  return new Response("Token inválido", { status: 403 });
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  const message = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  const contact = body.entry?.[0]?.changes?.[0]?.value?.contacts?.[0];

  if (!message) {
    return NextResponse.json({ ok: true });
  }

  const phone = message.from;
  const name = contact?.profile?.name || phone;
  const text = message.text?.body || "";

  const { data: chat } = await supabase
    .from("chats")
    .insert({
      name,
      phone,
      lastMsg: text,
      unread: 1,
      online: true,
    })
    .select()
    .single();

  if (chat) {
    await supabase.from("messages").insert({
      chat_id: chat.id,
      text,
      sender: "contact",
    });
  }

  return NextResponse.json({ ok: true });
}
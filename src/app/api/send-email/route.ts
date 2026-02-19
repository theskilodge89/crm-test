import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: NextRequest) {
  const { contact_id, subject, body } = await req.json();

  if (!contact_id || !subject || !body) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const { data: contact, error: contactError } = await supabase
    .from("contacts")
    .select("email, name")
    .eq("id", contact_id)
    .single();

  if (contactError || !contact) {
    return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  }

  // Send via Bluehost PHP mail endpoint
  const res = await fetch(`${process.env.BLUEHOST_API_URL}/send-email.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contact_id, subject, body }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Failed to send email" }));
    return NextResponse.json({ error: err.error }, { status: 500 });
  }

  // Log the email in Supabase
  await supabase.from("email_logs").insert([{ contact_id, subject, body }]);

  return NextResponse.json({ success: true });
}

import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const MAX_BODY_BYTES = 16 * 1024;
const EMAIL_PATTERN = /^[A-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i;
const SAUDI_MOBILE_PATTERN = /^(?:05[0-9]{8}|\+9665[0-9]{8}|9665[0-9]{8})$/;

function normalizeSaudiMobile(value: string) {
  const compact = value.replace(/[\s()-]/g, "");
  if (/^05[0-9]{8}$/.test(compact)) return `+966${compact.slice(1)}`;
  if (/^9665[0-9]{8}$/.test(compact)) return `+${compact}`;
  return compact;
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return NextResponse.json({ error: "نوع البيانات المرسلة غير مدعوم." }, { status: 415 });
    }

    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "حجم الرسالة أكبر من المسموح." }, { status: 413 });
    }

    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "حجم الرسالة أكبر من المسموح." }, { status: 413 });
    }

    const body: unknown = JSON.parse(rawBody);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "صيغة الرسالة غير صحيحة." }, { status: 400 });
    }

    const input = body as Record<string, unknown>;
    const name = typeof input.customer_name === "string" ? input.customer_name.trim() : "";
    const category = typeof input.category === "string" ? input.category.trim() : "";
    const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
    const rawPhone = typeof input.phone === "string" ? input.phone.trim() : "";
    const phone = rawPhone ? normalizeSaudiMobile(rawPhone) : "";
    const message = typeof input.message === "string" ? input.message.trim() : "";
    const website = typeof input.website === "string" ? input.website.trim() : "";

    const invalidEmail = Boolean(email) && (email.length > 254 || !EMAIL_PATTERN.test(email));
    const invalidPhone = Boolean(phone) && !SAUDI_MOBILE_PATTERN.test(phone);

    if (
      website ||
      (name.length > 0 && (name.length < 2 || name.length > 100)) ||
      !["inquiry", "complaint", "suggestion"].includes(category) ||
      (!email && !phone) ||
      invalidEmail ||
      invalidPhone ||
      message.length < 10 ||
      message.length > 3000 ||
      input.consent !== true
    ) {
      const error = invalidEmail
        ? "صيغة البريد الإلكتروني غير صحيحة. مثال: name@example.com"
        : invalidPhone
          ? "رقم الجوال غير صحيح. أدخل رقمًا سعوديًا مثل 05XXXXXXXX أو +9665XXXXXXXX."
          : "تحقق من البيانات، وأدخل البريد الإلكتروني أو رقم الجوال على الأقل.";
      return NextResponse.json({ error }, { status: 400 });
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      return NextResponse.json({ error: "إعدادات قاعدة البيانات غير مكتملة." }, { status: 500 });
    }

    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });

    const { error } = await supabase.from("contact_messages").insert({
      customer_name: name || null,
      category,
      email: email || null,
      phone: phone || null,
      message,
      consent: true,
    });

    if (error) {
      console.error("Contact message insert failed:", error.code || "unknown");
      return NextResponse.json({ error: "تعذر إرسال الرسالة حالياً. حاول مرة أخرى." }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "حدث خطأ أثناء معالجة الرسالة." }, { status: 400 });
  }
}

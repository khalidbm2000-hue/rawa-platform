import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const MAX_BODY_BYTES = 16 * 1024;

const ALLOWED_BRANDS = new Set(["صفاء","بيرين","هناء","لاقيسي","ڤڤيون","نوڤا","كيڤا","برو ماكس","ابيار","ليليا","اكويا","ميلاج","اكوا لايت"]);
const SUPPLIER_PRICE_PER_CARTON_BY_VOLUME: Record<number, number> = { 600: 10, 330: 10, 200: 10 };
const BOTTLES_PER_CARTON_BY_VOLUME: Record<number, number> = { 600: 30, 330: 40, 200: 48 };

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return NextResponse.json({ error: "نوع البيانات المرسلة غير مدعوم." }, { status: 415 });
    }

    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "حجم الطلب أكبر من المسموح." }, { status: 413 });
    }

    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "حجم الطلب أكبر من المسموح." }, { status: 413 });
    }

    const body: unknown = JSON.parse(rawBody);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "صيغة الطلب غير صحيحة." }, { status: 400 });
    }

    const input = body as Record<string, unknown>;
    const name = typeof input.customer_name === "string" ? input.customer_name.trim() : "";
    const phone = typeof input.phone === "string" ? input.phone.trim() : "";
    const brand = typeof input.brand === "string" ? input.brand.trim() : "";
    const quantity = Number(input.quantity);
    const volumeMl = Number(input.volume_ml);
    const supplierPrice = SUPPLIER_PRICE_PER_CARTON_BY_VOLUME[volumeMl];
    const bottlesPerCarton = BOTTLES_PER_CARTON_BY_VOLUME[volumeMl];
    const district = typeof input.district === "string" ? input.district.trim() : "";
    const location = typeof input.delivery_location === "string" ? input.delivery_location.trim() : "";
    const notes = typeof input.notes === "string" ? input.notes.trim() : "";
    const website = typeof input.website === "string" ? input.website.trim() : "";

    if (supplierPrice === undefined) {
      return NextResponse.json({ error: "سعر هذا الحجم لم يُعتمد بعد. لن يتم تسجيل الطلب قبل عرض السعر النهائي عليك." }, { status: 409 });
    }

    if (
      website.length > 0 ||
      name.length < 2 ||
      name.length > 100 ||
      !/^05\d{8}$/.test(phone) ||
      !ALLOWED_BRANDS.has(brand) ||
      ![200, 330, 600].includes(volumeMl) ||
      !Number.isFinite(supplierPrice) || supplierPrice <= 0 ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 10000 ||
      district.length < 2 ||
      district.length > 100 ||
      location.length < 5 ||
      location.length > 500 ||
      notes.length > 500 ||
      input.consent !== true
    ) {
      return NextResponse.json(
        { error: "يرجى التأكد من صحة البيانات." },
        { status: 400 }
      );
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      return NextResponse.json(
        { error: "إعدادات قاعدة البيانات غير مكتملة." },
        { status: 500 }
      );
    }

    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });

    const referenceCode = `RA-${crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`;

    const { error } = await supabase.from("orders").insert({
      reference_code: referenceCode,
      customer_name: name,
      phone,
      brand,
      volume_ml: volumeMl,
      bottles_per_carton: bottlesPerCarton,
      supplier_price_per_carton: supplierPrice,
      customer_total: (supplierPrice + 2) * quantity,
      quantity,
      district,
      delivery_location: location,
      notes: notes || null,
      consent: true,
    });

    if (error) {
      console.error("Order insert failed:", error.code || "unknown");
      return NextResponse.json(
        { error: "تعذر حفظ الطلب حالياً. حاول مرة أخرى." },
        { status: 500 }
      );
    }

    const notificationEmail = process.env.ORDER_NOTIFICATION_EMAIL;
    const resendApiKey = process.env.RESEND_API_KEY;
    const resendFromEmail = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";

    if (notificationEmail && resendApiKey) {
      const orderTotal = (supplierPrice + 2) * quantity;
      const adminUrl = "https://rawa-platform.vercel.app/admin";
      const emailText = [
        "يوجد طلب جديد في منصة رواء.",
        "",
        `رقم الطلب: ${referenceCode}`,
        `اسم العميل: ${name}`,
        `رقم الجوال: ${phone}`,
        `العلامة التجارية: ${brand}`,
        `حجم العبوة: ${volumeMl} مل`,
        `عدد الكراتين: ${quantity}`,
        `الحي: ${district}`,
        `موقع التوصيل: ${location}`,
        `الإجمالي للعميل: ${orderTotal} ريال`,
        notes ? `ملاحظات: ${notes}` : "",
        "",
        `لوحة الإدارة: ${adminUrl}`,
      ].filter(Boolean).join("\\n");

      try {
        const emailResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: `رواء <${resendFromEmail}>`,
            to: [notificationEmail],
            subject: `طلب جديد في رواء - ${referenceCode}`,
            text: emailText,
          }),
          signal: AbortSignal.timeout(8000),
        });

        if (!emailResponse.ok) {
          console.error("Order notification email failed with status:", emailResponse.status);
        }
      } catch (emailError) {
        console.error("Order notification email request failed:", emailError instanceof Error ? emailError.name : "unknown");
      }
    } else {
      console.warn("Order notification email is not configured.");
    }

    return NextResponse.json({ success: true, reference_code: referenceCode }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "حدث خطأ أثناء معالجة الطلب." },
      { status: 400 }
    );
  }
}

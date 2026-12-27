import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name = String(body.customer_name || "").trim();
    const phone = String(body.phone || "").trim();
    const brand = String(body.brand || "").trim();
    const quantity = Number(body.quantity);
    const district = String(body.district || "").trim();
    const location = String(body.delivery_location || "").trim();
    const notes = String(body.notes || "").trim();

    if (
      name.length < 2 ||
      name.length > 100 ||
      !/^05\d{8}$/.test(phone) ||
      brand !== "صفا" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 10000 ||
      district.length < 2 ||
      location.length < 5 ||
      body.consent !== true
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

    const supabase = createClient(url, key);

    const { error } = await supabase.from("orders").insert({
      customer_name: name,
      phone,
      brand,
      quantity,
      district,
      delivery_location: location,
      notes: notes || null,
      consent: true
    });

    if (error) {
      console.error(error.message);
      return NextResponse.json(
        { error: "تعذر حفظ الطلب." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "حدث خطأ أثناء معالجة الطلب." },
      { status: 400 }
    );
  }
}

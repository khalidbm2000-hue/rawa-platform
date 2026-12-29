"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Droplets, MapPin, Package, Phone, ShieldCheck, Truck } from "lucide-react";

type FormState = {
  customer_name: string;
  phone: string;
  brand: string;
  volume_ml: string;
  quantity: string;
  district: string;
  delivery_location: string;
  notes: string;
  consent: boolean;
};

const CUSTOMER_PRICE_PER_CARTON = 12;
const WATER_BRANDS = ["صفاء", "بيرين", "هناء", "لاقيسي", "ڤڤيون", "نوڤا", "كيڤا", "برو ماكس", "ابيار", "ليليا", "اكويا", "ميلاج", "أكوا لايف"];
const BOTTLES_PER_CARTON_BY_VOLUME: Record<number, number> = { 600: 30, 330: 40, 200: 48 };

const initialForm: FormState = {
  customer_name: "",
  phone: "",
  brand: "صفاء",
  volume_ml: "600",
  quantity: "10",
  district: "",
  delivery_location: "",
  notes: "",
  consent: false,
};

export default function Home() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [website, setWebsite] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [contact, setContact] = useState({ customer_name: "", category: "inquiry", email: "", phone: "", message: "", consent: false });
  const [contactLoading, setContactLoading] = useState(false);
  const [contactNotice, setContactNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [contactWebsite, setContactWebsite] = useState("");
  const selectedVolume = Number(form.volume_ml);
  const bottlesPerCarton = BOTTLES_PER_CARTON_BY_VOLUME[selectedVolume];
  const totalPrice = CUSTOMER_PRICE_PER_CARTON * Number(form.quantity || 0);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setContactNotice(null);
    const email = contact.email.trim();
    const compactPhone = contact.phone.replace(/[\s()-]/g, "");
    const emailPattern = /^[A-Z0-9!#$%&'*+/=?^_\x60{|}~-]+(?:\.[A-Z0-9!#$%&'*+/=?^_\x60{|}~-]+)*@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i;
    const phonePattern = /^(?:05[0-9]{8}|\+9665[0-9]{8}|9665[0-9]{8})$/;
    if (!email && !compactPhone) {
      setContactNotice({ type: "error", text: "أدخل البريد الإلكتروني أو رقم الجوال للتواصل معك." });
      return;
    }
    if (email && !emailPattern.test(email)) {
      setContactNotice({ type: "error", text: "صيغة البريد الإلكتروني غير صحيحة. مثال: name@example.com" });
      return;
    }
    if (compactPhone && !phonePattern.test(compactPhone)) {
      setContactNotice({ type: "error", text: "رقم الجوال غير صحيح. أدخل رقمًا سعوديًا مثل 05XXXXXXXX أو +9665XXXXXXXX." });
      return;
    }
    setContactLoading(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...contact, website: contactWebsite }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "تعذر إرسال الرسالة حالياً.");
      setContactNotice({ type: "success", text: "وصلتنا رسالتك بنجاح. سنراجعها ونتواصل معك عبر بيانات التواصل التي أدخلتها." });
      setContact({ customer_name: "", category: "inquiry", email: "", phone: "", message: "", consent: false });
      setContactWebsite("");
    } catch (error) {
      setContactNotice({ type: "error", text: error instanceof Error ? error.message : "حدث خطأ غير متوقع." });
    } finally {
      setContactLoading(false);
    }
  }

  function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setConfirming(true);
  }

  async function confirmOrder() {
    setConfirming(false);
    setLoading(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, volume_ml: Number(form.volume_ml), quantity: Number(form.quantity), website }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "تعذر إرسال الطلب حالياً.");
      setMessage({ type: "success", text: "تم إرسال طلبك بنجاح. سوف يتواصل معك المندوب في أقرب وقت ممكن. شكراً لثقتكم بنا." });
      setForm(initialForm);
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "حدث خطأ غير متوقع." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen overflow-hidden">
      <header className="site-header">
        <div className="container site-nav">
          <Link href="/" className="brand-lockup" aria-label="رواء الرئيسية">
            <span className="brand-mark"><Droplets size={25} strokeWidth={2.4} /></span>
            <span className="brand-wordmark"><strong>رواء</strong><small>RAWA</small></span>
          </Link>
          <nav className="main-nav" aria-label="التنقل الرئيسي">
            <Link href="#how">كيف تعمل رواء</Link>
            <Link href="#order">اطلب الآن</Link>
            <Link href="#contact">تواصل معنا</Link>
          </nav>
          <Link href="#order" className="header-cta">ابدأ طلبك <span aria-hidden="true">←</span></Link>
        </div>
      </header>

      <section className="hero-section">
        <div className="container grid items-center gap-12 py-16 md:grid-cols-[1.05fr_.95fr] md:py-24">
          <div className="relative z-10">
            <span className="eyebrow"><span className="eyebrow-dot" /> خيارات مياه متعددة في جدة، بطلب أسهل</span>
            <h1 className="mt-6 text-4xl font-black leading-[1.35] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.65rem]">مياهك صارت أقرب</h1>
            <p className="mt-4 text-lg font-bold text-blue-700">بطلب أسهل وتجربة أريح</p><p className="mt-3 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">تحتاج كمية مياه لمكتبك أو منزلك أو منشأتك؟ اختر العلامة التجارية والكمية، وحدّد موقعك وأرسل طلبك بسهولة. بعدها يتواصل معك المورد مباشرة لتأكيد التفاصيل.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#order" className="primary-button">اطلب مياهك الآن <span aria-hidden>←</span></Link>
              <Link href="#how" className="secondary-button">كيف تعمل رواء؟</Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold text-slate-600">
              <span className="inline-flex items-center gap-2"><MapPin size={17} className="text-blue-600" /> جدة حالياً</span>
              <span className="inline-flex items-center gap-2"><Package size={17} className="text-blue-600" /> طلبات كميات كبيرة</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck size={17} className="text-blue-600" /> خطوات واضحة وآمنة</span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="water-orb orb-one" /><div className="water-orb orb-two" />
            <div className="water-card">
              <div className="flex items-center justify-between"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">تجربة طلب أسهل</span><Droplets className="text-blue-500" size={23} /></div>
              <div className="bottle-scene flex items-end justify-center gap-1"><img src="/images/water-bottle.svg" alt="عبوة مياه كبيرة" className="h-56 w-28 object-contain drop-shadow-xl" /><img src="/images/water-bottle.svg" alt="عبوة مياه متوسطة" className="h-44 w-24 object-contain drop-shadow-xl" /><img src="/images/water-bottle.svg" alt="عبوة مياه صغيرة" className="h-32 w-20 object-contain drop-shadow-xl" /></div>
              <div className="mt-5 border-t border-slate-100 pt-4"><div className="flex items-center justify-between"><span className="font-bold text-slate-900">خيارات المياه</span><span className="text-sm text-slate-500">العلامة التجارية</span></div><div className="mt-3 flex items-center justify-between"><span className="text-2xl font-black text-blue-700">20 <small className="text-sm font-semibold text-slate-500">كرتون</small></span><span className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">أرسل طلبك</span></div></div>
            </div>
            <div className="floating-note"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><CheckCircle2 size={19} /></span><span><b className="block text-sm text-slate-900">خطوات بسيطة</b><small className="text-slate-500">من الطلب إلى التواصل</small></span></div>
          </div>
        </div>
      </section>

      <section id="how" className="container py-16 md:py-20">
        <div className="mx-auto max-w-2xl text-center"><span className="section-kicker">كيف تعمل رواء؟</span><h2 className="section-title">ثلاث خطوات وتكون أرسلت طلبك</h2><p className="mt-3 leading-7 text-slate-500">نستقبل طلبك ونحيله للمورد ليتواصل معك مباشرة لتأكيد التفاصيل.</p></div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[{n:"01",icon:<Package size={22}/>,title:"حدد طلبك",desc:"اختر العلامة التجارية والكمية المطلوبة."},{n:"02",icon:<Phone size={22}/>,title:"أرسل بياناتك",desc:"أدخل رقم التواصل وموقع التسليم في جدة."},{n:"03",icon:<Truck size={22}/>,title:"تواصل مع المورد",desc:"يتم تحويل طلبك للمورد ليتواصل معك ويؤكد التفاصيل."}].map((item)=><div className="step-card" key={item.n}><span className="step-number">{item.n}</span><span className="step-icon">{item.icon}</span><h3 className="mt-5 text-lg font-extrabold text-slate-900">{item.title}</h3><p className="mt-2 text-sm leading-7 text-slate-500">{item.desc}</p></div>)}
        </div>
      </section>

      <section id="order" className="order-section py-16 md:py-20">
        <div className="container grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-start">
          <div className="pt-3"><span className="section-kicker">ابدأ الآن</span><h2 className="mt-4 text-3xl font-black leading-relaxed text-slate-950 sm:text-4xl">ابدأ طلبك<br /><span className="text-blue-600">من رواء.</span></h2><p className="mt-4 max-w-md leading-8 text-slate-600">عبّئ البيانات التالية وسنستقبل طلبك. إرسال الطلب لا يعني تأكيد توفر الكمية أو موعد التوصيل؛ المورد سيتواصل معك للتأكيد.</p><div className="mt-8 rounded-2xl border border-blue-100 bg-white/80 p-5"><div className="flex gap-3"><ShieldCheck className="mt-1 shrink-0 text-blue-600" size={22}/><p className="text-sm leading-7 text-slate-600">لن تُستخدم بيانات التواصل والموقع إلا لمعالجة طلبك ومشاركتها مع المورد لهذا الغرض.</p></div></div></div>
          <form onSubmit={submitOrder} className="order-form">
            <div className="mb-7"><h3 className="text-xl font-extrabold text-slate-900">نموذج الطلب</h3><p className="mt-1 text-sm text-slate-500">جميع الحقول المعلّمة مطلوبة.</p></div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="field-label">الاسم الكامل<input required minLength={2} maxLength={100} value={form.customer_name} onChange={(e)=>update("customer_name",e.target.value)} placeholder="اكتب اسمك" className="field-input" /></label>
              <label className="field-label">رقم الجوال<input required inputMode="numeric" pattern="05[0-9]{8}" maxLength={10} value={form.phone} onChange={(e)=>update("phone",e.target.value.replace(/\D/g,"").slice(0,10))} placeholder="05xxxxxxxx" className="field-input" /></label>
              <div className="field-label sm:col-span-2"><span>اختر العلامة التجارية</span><div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">{WATER_BRANDS.map((brand) => <button key={brand} type="button" onClick={() => update("brand", brand)} aria-pressed={form.brand === brand} className={`brand-choice flex min-h-28 items-center gap-3 rounded-2xl border p-3 text-right transition-all ${form.brand === brand ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100" : "border-slate-200 bg-white hover:border-blue-200 hover:bg-blue-50/40"}`}><span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-white p-1 shadow-sm"><span aria-label={`شعار ${brand}`} role="img" className="block h-full w-full bg-no-repeat" style={{backgroundImage:({"صفاء":"url(https://cdn31716-fc.shahbandr.store/genimage/31716-shahos/2026/03/17181604/Safa-Makkah.png)","بيرين":"url(https://fastly.mwm-storage.mwmcdn.com/raw_files/bfaefc51-d710-4a09-b129-20b8a50bbfb2)","هناء":"url(https://cdn.brandfetch.io/idHE7rdK2X/w/300/h/92/theme/dark/logo.png?c=1bxid64Mup7aczewSAYMX&t=1796121216636)","نوڤا":"url(https://novawater-api-cms.azurewebsites.net/Images/NavbarLogoUrl2.png)","ڤڤيون":"url(https://www.vveyon.com/uploads/settings/1614366684.png)","اكويا":"url(https://akoyawater.sa/storage/173841/conversions/6a13957882c53_AKOYA-330-web.png)","أكوا لايف":"url(https://cdn.salla.sa/WzDKq/c2f6de40-e39b-428c-a11a-118d5be4955a-500x500-M9tk5Jh2ljNSx8WnTaC1KD4uPN0TEQYnHUEFJKsg.jpg)"}[brand] || "url(data:image/webp;base64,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)"),backgroundSize:({"صفاء":"contain","بيرين":"contain","هناء":"contain","نوڤا":"contain","ڤڤيون":"contain","اكويا":"contain","أكوا لايف":"contain"}[brand] || "300% 300%"),backgroundPosition:({"صفاء":"center","بيرين":"center","هناء":"center","نوڤا":"center","ڤڤيون":"center","اكويا":"center","أكوا لايف":"center"}[brand] || ({"لاقيسي":"0% 0%","برو ماكس":"50% 0%","ابيار":"100% 0%","ليليا":"0% 50%","ميلاج":"50% 50%","نوڤا":"100% 50%","كيڤا":"0% 100%"} as Record<string,string>)[brand] || "50% 100%")}}>{!({"لاقيسي":1,"برو ماكس":1,"ابيار":1,"ليليا":1,"ميلاج":1,"نوڤا":1,"كيڤا":1,"صفاء":1,"بيرين":1,"هناء":1,"ڤڤيون":1,"اكويا":1,"أكوا لايف":1} as Record<string,number>)[brand] && <strong className="text-center text-[10px] font-black text-slate-700">{brand}</strong>}</span></span><span className="min-w-0"><strong className="block text-sm font-extrabold text-slate-900">{brand}</strong><small className="mt-1 block text-xs text-slate-500">مياه معبأة</small></span>{form.brand === brand && <CheckCircle2 size={17} className="mr-auto shrink-0 text-blue-600" />}</button>)}</div><p className="mt-2 text-xs font-normal text-slate-500">تُعرض صور العلامات من مواقعها ومصادر المنتجات المتاحة.</p></div>
              <div className="field-label sm:col-span-2"><span>اختر حجم العبوة</span><div className="mt-2 grid grid-cols-3 gap-3">{[{value:"600",count:30},{value:"330",count:40},{value:"200",count:48}].map((size) => <button key={size.value} type="button" onClick={() => update("volume_ml",size.value)} aria-pressed={form.volume_ml === size.value} className={`flex flex-col items-center rounded-2xl border p-3 transition-all ${form.volume_ml === size.value ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100" : "border-slate-200 bg-white hover:border-blue-200"}`}><img src="/images/water-bottle.svg" alt="" className={`object-contain ${size.value === "600" ? "h-20 w-12" : size.value === "330" ? "h-16 w-10" : "h-12 w-8"}`} /><strong className="mt-2 text-sm text-slate-900">{size.value} مل</strong><small className="mt-1 text-xs text-slate-500">{size.count} حبة بالكرتون</small></button>)}</div></div>
              <div className="field-label">عدد الحبات في الكرتون<span className="field-input block bg-slate-50">{bottlesPerCarton} حبة</span></div>
              <div className="field-label"><span>الكمية (كرتون)</span><div className="flex items-center gap-2"><button type="button" aria-label="تقليل الكمية" onClick={()=>update("quantity",String(Math.max(1,Number(form.quantity || 1)-1)))} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-2xl font-bold text-slate-700 hover:border-blue-300 hover:text-blue-700">−</button><input required type="number" min="1" max="10000" step="1" value={form.quantity} onChange={(e)=>update("quantity",e.target.value)} className="field-input text-center font-extrabold" /><button type="button" aria-label="زيادة الكمية" onClick={()=>update("quantity",String(Math.min(10000,Number(form.quantity || 0)+1)))} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-2xl font-bold text-blue-700 hover:bg-blue-100">+</button></div></div>
              <label className="field-label sm:col-span-2">الحي في جدة<input required minLength={2} maxLength={100} value={form.district} onChange={(e)=>update("district",e.target.value)} placeholder="مثال: حي الصفا" className="field-input" /></label>
              <label className="field-label sm:col-span-2">العنوان التفصيلي أو رابط الموقع<textarea required minLength={5} maxLength={500} rows={3} value={form.delivery_location} onChange={(e)=>update("delivery_location",e.target.value)} placeholder="اكتب العنوان أو أضف رابط موقعك على الخريطة" className="field-input resize-y" /></label>
              <label className="field-label sm:col-span-2">ملاحظات إضافية <span className="font-normal text-slate-400">(اختياري)</span><textarea maxLength={500} rows={2} value={form.notes} onChange={(e)=>update("notes",e.target.value)} placeholder="أي تفاصيل تساعد في تنفيذ طلبك" className="field-input resize-y" /></label>
            </div>
            <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm leading-7 text-slate-600"><input type="checkbox" checked={form.consent} onChange={(e)=>update("consent",e.target.checked)} required className="mt-2 h-4 w-4 accent-blue-600" /><span>أوافق على استخدام بياناتي ومشاركتها مع المورد لغرض معالجة هذا الطلب والتواصل معي بشأنه.</span></label>
            {message && <div role="status" className={message.type === "success" ? "mt-6 flex gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-5 text-emerald-950 shadow-sm" : "mt-5 rounded-xl bg-red-50 p-4 text-sm leading-7 text-red-700"}>{message.type === "success" && <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><CheckCircle2 size={25}/></span>}<div>{message.type === "success" && <strong className="mb-1 block text-base font-black">وصل طلبك بنجاح</strong>}<p className="text-sm leading-7">{message.text}</p></div></div>}
            <input aria-hidden="true" tabIndex={-1} autoComplete="off" name="website" value={website} onChange={(event) => setWebsite(event.target.value)} className="sr-only" />
            <div className="mt-6 rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50 p-5"><div className="flex items-center justify-between gap-3"><span className="text-sm font-bold text-slate-600">سعر الكرتون</span><strong className="text-xl font-black text-slate-900">12 ر.س</strong></div><div className="mt-4 flex items-center justify-between gap-3"><span className="text-sm font-bold text-slate-600">عدد الكراتين</span><span className="rounded-full bg-white px-3 py-1 text-sm font-extrabold text-blue-700">{form.quantity || 0}</span></div><div className="mt-4 border-t border-blue-100 pt-4"><div className="flex items-end justify-between gap-3"><span className="text-sm font-bold text-slate-600">الإجمالي</span><strong className="text-3xl font-black tracking-tight text-blue-700">{Number.isFinite(totalPrice) ? totalPrice.toLocaleString("ar-SA") : "—"} <small className="text-base">ريال</small></strong></div><p className="mt-2 text-xs text-slate-500">يتحدث الإجمالي تلقائياً مع تغيير الكمية.</p></div></div>
            <button type="submit" disabled={loading || !Number.isSafeInteger(Number(form.quantity)) || Number(form.quantity) < 1} className="primary-button mt-6 w-full justify-center disabled:cursor-not-allowed disabled:opacity-60">{loading ? "جارٍ الإرسال..." : "مراجعة الطلب وتأكيده"}</button>
            <p className="mt-4 text-center text-xs text-slate-400">رواء وسيط لاستقبال الطلبات وتحويلها للمورد، وليست جهة التوصيل.</p>
          </form>
        </div>
      </section>

      {confirming && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="confirm-order-title"><div className="w-full max-w-md rounded-[2rem] bg-white p-7 shadow-2xl"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><Package size={27}/></div><h3 id="confirm-order-title" className="mt-5 text-center text-xl font-black text-slate-950">تأكيد طلبك</h3><p className="mt-2 text-center text-sm leading-7 text-slate-600">راجع تفاصيل طلبك قبل الإرسال. سيتواصل معك المندوب لتأكيد السعر والتوفر وموعد التوصيل.</p><div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm leading-8"><div className="flex justify-between"><span>العلامة</span><strong>{form.brand}</strong></div><div className="flex justify-between"><span>حجم العبوة</span><strong>{form.volume_ml} مل</strong></div><div className="flex justify-between"><span>عدد الحبات بالكرتون</span><strong>{bottlesPerCarton} حبة</strong></div><div className="flex justify-between"><span>سعر الكرتون</span><strong>12 ر.س</strong></div><div className="flex justify-between"><span>الكمية</span><strong>{form.quantity} كرتون</strong></div><div className="flex justify-between"><span>الإجمالي</span><strong className="text-blue-700">{totalPrice.toLocaleString("ar-SA")} ر.س</strong></div><div className="flex justify-between"><span>الحي</span><strong>{form.district || "—"}</strong></div></div><div className="mt-6 grid grid-cols-2 gap-3"><button type="button" onClick={()=>setConfirming(false)} className="secondary-button justify-center">مراجعة الطلب</button><button type="button" onClick={()=>void confirmOrder()} disabled={loading} className="primary-button justify-center disabled:opacity-60">{loading ? "جارٍ الإرسال..." : "تأكيد وإرسال"}</button></div></div></div>}

      <section id="contact" className="container py-16 md:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="section-kicker">نحن نسمعك</span>
          <h2 className="section-title">الاستفسارات والشكاوى</h2>
          <p className="mt-3 leading-7 text-slate-500">اكتب رسالتك وسنراجعها، ثم نتواصل معك عبر البريد الإلكتروني أو رقم الجوال الذي تدخله.</p>
        </div>
        <form onSubmit={submitContact} className="order-form mx-auto mt-8 max-w-2xl">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="field-label">نوع الرسالة
              <select value={contact.category} onChange={(e)=>setContact((v)=>({...v,category:e.target.value}))} className="field-input">
                <option value="inquiry">استفسار</option><option value="complaint">شكوى</option><option value="suggestion">اقتراح</option>
              </select>
            </label>
            <label className="field-label">الاسم <span className="font-normal text-slate-400">(اختياري)</span>
              <input maxLength={100} value={contact.customer_name} onChange={(e)=>setContact((v)=>({...v,customer_name:e.target.value}))} placeholder="اسمك" className="field-input" />
            </label>
            <label className="field-label">البريد الإلكتروني <span className="font-normal text-slate-400">(اختياري)</span>
              <input type="email" maxLength={254} value={contact.email} onChange={(e)=>setContact((v)=>({...v,email:e.target.value}))} placeholder="name@example.com" autoComplete="email" className="field-input" />
            </label>
            <label className="field-label">رقم الجوال <span className="font-normal text-slate-400">(اختياري)</span>
              <input type="tel" inputMode="tel" maxLength={20} value={contact.phone} onChange={(e)=>setContact((v)=>({...v,phone:e.target.value}))} placeholder="05xxxxxxxx أو +9665xxxxxxxx" pattern="(?:05[0-9]{8}|\\+9665[0-9]{8}|9665[0-9]{8})" title="أدخل رقم جوال سعودي صحيحًا مثل 05XXXXXXXX أو +9665XXXXXXXX" autoComplete="tel" className="field-input" />
            </label>
            <label className="field-label sm:col-span-2">تفاصيل الرسالة
              <textarea required minLength={10} maxLength={3000} rows={5} value={contact.message} onChange={(e)=>setContact((v)=>({...v,message:e.target.value}))} placeholder="اكتب استفسارك أو شكواك بالتفصيل..." className="field-input resize-y" />
            </label>
          </div>
          <p className="mt-3 text-xs leading-6 text-slate-500">يجب إدخال وسيلة تواصل واحدة على الأقل. البريد بصيغة صحيحة، ورقم الجوال السعودي بصيغة 05XXXXXXXX أو +9665XXXXXXXX.</p>
          <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-7 text-slate-600">
            <input type="checkbox" checked={contact.consent} onChange={(e)=>setContact((v)=>({...v,consent:e.target.checked}))} required className="mt-2 h-4 w-4 accent-blue-600" />
            <span>أوافق على استخدام بيانات التواصل التي أدخلتها للرد على رسالتي ومعالجة الاستفسار أو الشكوى.</span>
          </label>
          <input aria-hidden="true" tabIndex={-1} autoComplete="off" name="contact_website" value={contactWebsite} onChange={(e)=>setContactWebsite(e.target.value)} className="sr-only" />
          {contactNotice && <div role="status" className={contactNotice.type === "success" ? "mt-5 rounded-xl bg-emerald-50 p-4 text-sm leading-7 text-emerald-800" : "mt-5 rounded-xl bg-red-50 p-4 text-sm leading-7 text-red-700"}>{contactNotice.text}</div>}
          <button type="submit" disabled={contactLoading} className="primary-button mt-6 w-full justify-center disabled:cursor-not-allowed disabled:opacity-60">{contactLoading ? "جارٍ إرسال الرسالة..." : "إرسال الرسالة"}</button>
        </form>
      </section>

      <footer className="border-t border-slate-100 bg-white py-8"><div className="container flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-right"><div className="flex items-center gap-2 font-extrabold text-slate-800"><Droplets size={19} className="text-blue-600"/> رواء RAWA</div><p className="text-xs text-slate-400">© {new Date().getFullYear()} رواء. جميع الحقوق محفوظة.</p><div className="flex flex-wrap items-center gap-4 text-xs text-slate-500"><Link href="/privacy" className="hover:text-blue-600">سياسة الخصوصية</Link><Link href="/terms" className="hover:text-blue-600">الشروط والأحكام</Link><Link href="#contact" className="hover:text-blue-600">الاستفسارات والشكاوى</Link><span>طلبات المياه في جدة</span></div></div></footer>
    </main>
  );
}

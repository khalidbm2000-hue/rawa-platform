"use client";

import { FormEvent, useState } from "react";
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

const SUPPLIER_PRICE_PER_CARTON_BY_VOLUME: Record<number, number> = { 600: 10, 330: 10, 200: 10 };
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
  const supplierPrice = SUPPLIER_PRICE_PER_CARTON_BY_VOLUME[selectedVolume];
  const bottlesPerCarton = BOTTLES_PER_CARTON_BY_VOLUME[selectedVolume];
  const customerPricePerCarton = supplierPrice + 2;
  const totalWithCommission = customerPricePerCarton * Number(form.quantity || 0);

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
          <a href="#" className="brand-lockup" aria-label="رواء الرئيسية">
            <span className="brand-mark"><Droplets size={25} strokeWidth={2.4} /></span>
            <span className="brand-wordmark"><strong>رواء</strong><small>RAWA</small></span>
          </a>
          <nav className="main-nav" aria-label="التنقل الرئيسي">
            <a href="#how">كيف تعمل رواء</a>
            <a href="#order">اطلب الآن</a>
            <a href="#contact">تواصل معنا</a>
          </nav>
          <a href="#order" className="header-cta">ابدأ طلبك <span aria-hidden="true">←</span></a>
        </div>
      </header>

      <section className="hero-section">
        <div className="container grid items-center gap-12 py-16 md:grid-cols-[1.05fr_.95fr] md:py-24">
          <div className="relative z-10">
            <span className="eyebrow"><span className="eyebrow-dot" /> خيارات مياه متعددة في جدة، بطلب أسهل</span>
            <h1 className="mt-6 text-4xl font-black leading-[1.35] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.65rem]">مياهك صارت أقرب</h1>
            <p className="mt-4 text-lg font-bold text-blue-700">بطلب أسهل وتجربة أريح</p><p className="mt-3 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">تحتاج كمية مياه لمكتبك أو منزلك أو منشأتك؟ اختر العلامة التجارية والكمية، وحدّد موقعك وأرسل طلبك بسهولة. بعدها يتواصل معك المورد مباشرة لتأكيد التفاصيل.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#order" className="primary-button">اطلب مياهك الآن <span aria-hidden>←</span></a>
              <a href="#how" className="secondary-button">كيف تعمل رواء؟</a>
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
              <div className="bottle-scene"><div className="bottle bottle-back" /><div className="bottle bottle-front"><span>RAWA</span></div><div className="bottle bottle-side" /></div>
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
              <label className="field-label">العلامة التجارية<select value={form.brand} onChange={(e)=>update("brand",e.target.value)} className="field-input"><option value="صفاء">صفاء</option><option value="بيرين">بيرين</option><option value="هناء">هناء</option><option value="لاقيسي">لاقيسي</option><option value="ڤڤيون">ڤڤيون</option><option value="نوڤا">نوڤا</option><option value="كيڤا">كيڤا</option><option value="برو ماكس">برو ماكس</option><option value="ابيار">ابيار</option><option value="ليليا">ليليا</option><option value="اكويا">اكويا</option><option value="ميلاج">ميلاج</option><option value="اكوا لايت">اكوا لايت</option></select></label>
              <label className="field-label">حجم العبوة<select value={form.volume_ml} onChange={(e)=>update("volume_ml",e.target.value)} className="field-input"><option value="600">600 مل</option><option value="330">330 مل</option><option value="200">200 مل</option></select></label>
              <div className="field-label">عدد الحبات في الكرتون<span className="field-input block bg-slate-50">{bottlesPerCarton} حبة</span></div>
              <label className="field-label">الكمية (كرتون)<input required type="number" min="1" max="10000" step="1" value={form.quantity} onChange={(e)=>update("quantity",e.target.value)} className="field-input" /></label>
              <label className="field-label sm:col-span-2">الحي في جدة<input required minLength={2} maxLength={100} value={form.district} onChange={(e)=>update("district",e.target.value)} placeholder="مثال: حي الصفا" className="field-input" /></label>
              <label className="field-label sm:col-span-2">العنوان التفصيلي أو رابط الموقع<textarea required minLength={5} maxLength={500} rows={3} value={form.delivery_location} onChange={(e)=>update("delivery_location",e.target.value)} placeholder="اكتب العنوان أو أضف رابط موقعك على الخريطة" className="field-input resize-y" /></label>
              <label className="field-label sm:col-span-2">ملاحظات إضافية <span className="font-normal text-slate-400">(اختياري)</span><textarea maxLength={500} rows={2} value={form.notes} onChange={(e)=>update("notes",e.target.value)} placeholder="أي تفاصيل تساعد في تنفيذ طلبك" className="field-input resize-y" /></label>
            </div>
            <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm leading-7 text-slate-600"><input type="checkbox" checked={form.consent} onChange={(e)=>update("consent",e.target.checked)} required className="mt-2 h-4 w-4 accent-blue-600" /><span>أوافق على استخدام بياناتي ومشاركتها مع المورد لغرض معالجة هذا الطلب والتواصل معي بشأنه.</span></label>
            {message && <div role="status" className={message.type === "success" ? "mt-6 flex gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-5 text-emerald-950 shadow-sm" : "mt-5 rounded-xl bg-red-50 p-4 text-sm leading-7 text-red-700"}>{message.type === "success" && <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><CheckCircle2 size={25}/></span>}<div>{message.type === "success" && <strong className="mb-1 block text-base font-black">وصل طلبك بنجاح</strong>}<p className="text-sm leading-7">{message.text}</p></div></div>}
            <input aria-hidden="true" tabIndex={-1} autoComplete="off" name="website" value={website} onChange={(event) => setWebsite(event.target.value)} className="sr-only" />
            <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-sm leading-7 text-blue-950"><strong>تفاصيل السعر</strong><div className="mt-2 grid grid-cols-2 gap-2"><span>سعر المورد للكرتون</span><b>{supplierPrice.toLocaleString("ar-SA")} ر.س</b><span>عمولة رواء للكرتون</span><b>2 ر.س</b><span>عدد الحبات بالكرتون</span><b>{bottlesPerCarton} حبة</b></div><div className="mt-3 border-t border-blue-200 pt-3"><p>سعر الكرتون عليك شاملاً العمولة: <b>{customerPricePerCarton.toLocaleString("ar-SA")} ر.س</b></p><p>الإجمالي لـ {form.quantity || 0} كرتون: <b className="text-lg">{Number.isFinite(totalWithCommission) ? totalWithCommission.toLocaleString("ar-SA") : "—"} ر.س</b></p></div></div>
            <button type="submit" disabled={loading || supplierPrice === undefined || !Number.isSafeInteger(Number(form.quantity)) || Number(form.quantity) < 1} className="primary-button mt-6 w-full justify-center disabled:cursor-not-allowed disabled:opacity-60">{loading ? "جارٍ الإرسال..." : supplierPrice === undefined ? "بانتظار اعتماد السعر" : "مراجعة الطلب وتأكيده"}</button>
            <p className="mt-4 text-center text-xs text-slate-400">رواء وسيط لاستقبال الطلبات وتحويلها للمورد، وليست جهة التوصيل.</p>
          </form>
        </div>
      </section>

      {confirming && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="confirm-order-title"><div className="w-full max-w-md rounded-[2rem] bg-white p-7 shadow-2xl"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><Package size={27}/></div><h3 id="confirm-order-title" className="mt-5 text-center text-xl font-black text-slate-950">تأكيد طلبك</h3><p className="mt-2 text-center text-sm leading-7 text-slate-600">راجع تفاصيل طلبك قبل الإرسال. سيتواصل معك المندوب لتأكيد السعر والتوفر وموعد التوصيل.</p><div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm leading-8"><div className="flex justify-between"><span>العلامة</span><strong>{form.brand}</strong></div><div className="flex justify-between"><span>حجم العبوة</span><strong>{form.volume_ml} مل</strong></div><div className="flex justify-between"><span>عدد الحبات بالكرتون</span><strong>{bottlesPerCarton} حبة</strong></div><div className="flex justify-between"><span>سعر الكرتون شامل العمولة</span><strong>{customerPricePerCarton} ر.س</strong></div><div className="flex justify-between"><span>الكمية</span><strong>{form.quantity} كرتون</strong></div><div className="flex justify-between"><span>الإجمالي شامل العمولة</span><strong>{totalWithCommission === null ? "بانتظار اعتماد السعر" : `${totalWithCommission.toLocaleString("ar-SA")} ر.س`}</strong></div><div className="flex justify-between"><span>الحي</span><strong>{form.district || "—"}</strong></div></div><div className="mt-6 grid grid-cols-2 gap-3"><button type="button" onClick={()=>setConfirming(false)} className="secondary-button justify-center">مراجعة الطلب</button><button type="button" onClick={()=>void confirmOrder()} disabled={loading} className="primary-button justify-center disabled:opacity-60">{loading ? "جارٍ الإرسال..." : "تأكيد وإرسال"}</button></div></div></div>}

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

      <footer className="border-t border-slate-100 bg-white py-8"><div className="container flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-right"><div className="flex items-center gap-2 font-extrabold text-slate-800"><Droplets size={19} className="text-blue-600"/> رواء RAWA</div><p className="text-xs text-slate-400">© {new Date().getFullYear()} رواء. جميع الحقوق محفوظة.</p><div className="flex flex-wrap items-center gap-4 text-xs text-slate-500"><a href="/privacy" className="hover:text-blue-600">سياسة الخصوصية</a><a href="/terms" className="hover:text-blue-600">الشروط والأحكام</a><a href="#contact" className="hover:text-blue-600">الاستفسارات والشكاوى</a><span>طلبات المياه في جدة</span></div></div></footer>
    </main>
  );
}

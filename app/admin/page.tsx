"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { createClient, Session } from "@supabase/supabase-js";
import { Download, LogOut, RefreshCw, Search, ShieldCheck } from "lucide-react";

type ContactMessage = {
  id: string;
  customer_name: string | null;
  category: "inquiry" | "complaint" | "suggestion";
  email: string | null;
  phone: string | null;
  message: string;
  status: "new" | "in_progress" | "replied" | "closed";
  created_at: string;
};

const CONTACT_STATUSES = [
  { value: "new", label: "جديدة" },
  { value: "in_progress", label: "قيد المعالجة" },
  { value: "replied", label: "تم الرد" },
  { value: "closed", label: "مغلقة" },
];

const CONTACT_CATEGORIES: Record<ContactMessage["category"], string> = {
  inquiry: "استفسار",
  complaint: "شكوى",
  suggestion: "اقتراح",
};

type Order = {
  id: string;
  reference_code: string | null;
  customer_name: string;
  phone: string;
  brand: string;
  volume_ml: number;
  bottles_per_carton: number;
  supplier_price_per_carton: number | null;
  customer_total: number | null;
  quantity: number;
  district: string;
  delivery_location: string;
  notes: string | null;
  status: string;
  sold_quantity: number;
  commission_per_carton: number;
  commission_amount: number;
  created_at: string;
};

const STATUSES = [
  { value: "new", label: "طلب جديد" },
  { value: "reviewed", label: "تمت المراجعة" },
  { value: "sent_to_supplier", label: "أُرسل للمورد" },
  { value: "contacted", label: "تم التواصل" },
  { value: "agreed", label: "تم الاتفاق" },
  { value: "delivered", label: "تم التوصيل" },
  { value: "cancelled", label: "ملغي" },
];

export default function AdminPage() {
  const supabase = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    return url && key ? createClient(url, key) : null;
  }, []);

  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [contactDrafts, setContactDrafts] = useState<Record<string, string>>({});
  const [drafts, setDrafts] = useState<Record<string, { status: string; sold_quantity: string }>>({});
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savingContactId, setSavingContactId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState("");
  const [newOrderAlerts, setNewOrderAlerts] = useState<Order[]>([]);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>("default");
  const seenOrderIdsRef = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (!supabase) {
      setChecking(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      const current = data.session;
      setSession(current);
      setIsAdmin(current?.user.app_metadata?.role === "admin");
      setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setIsAdmin(nextSession?.user.app_metadata?.role === "admin");
      setChecking(false);
    });
    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  async function loadOrders(silent = false) {
    if (!supabase || !isAdmin) return;
    if (!silent) setLoadingOrders(true);
    setNotice("");
    const { data, error } = await supabase
      .from("orders")
      .select("id,reference_code,customer_name,phone,brand,volume_ml,bottles_per_carton,supplier_price_per_carton,customer_total,quantity,district,delivery_location,notes,status,sold_quantity,commission_per_carton,commission_amount,created_at")
      .order("created_at", { ascending: false });
    if (error) {
      setNotice("تعذر تحميل الطلبات. تحقق من صلاحية المدير وسياسات قاعدة البيانات.");
    } else {
      const rows = (data ?? []) as Order[];
      const knownIds = seenOrderIdsRef.current;
      if (knownIds === null) {
        seenOrderIdsRef.current = new Set(rows.map((order) => order.id));
      } else {
        const arriving = rows.filter((order) => !knownIds.has(order.id));
        if (arriving.length > 0) {
          setNewOrderAlerts((current) => [...arriving, ...current].slice(0, 10));
          if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
            arriving.forEach((order) => new Notification("طلب جديد في رواء", {
              body: `${order.reference_code || "طلب جديد"} — ${order.customer_name} — ${order.quantity} كرتون`,
              tag: `rawa-order-${order.id}`,
            }));
          }
        }
        seenOrderIdsRef.current = new Set([...knownIds, ...rows.map((order) => order.id)]);
      }
      setOrders(rows);
      setDrafts(Object.fromEntries(rows.map((order) => [order.id, {
        status: order.status,
        sold_quantity: String(order.sold_quantity ?? 0),
      }])));
    }
    if (!silent) setLoadingOrders(false);
  }

  useEffect(() => {
    if (isAdmin) { void loadOrders(); void loadContactMessages(); }
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotificationPermission(Notification.permission);
    }
    const interval = window.setInterval(() => { void loadOrders(true); }, 20000);
    return () => window.clearInterval(interval);
  }, [isAdmin]);

  async function enableBrowserNotifications() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotice("هذا المتصفح لا يدعم إشعارات سطح المكتب.");
      return;
    }
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
    setNotice(permission === "granted"
      ? "تم تفعيل إشعارات الطلبات على هذا الجهاز."
      : "لم يتم السماح بإشعارات المتصفح. ستظل التنبيهات ظاهرة داخل لوحة الإدارة.");
  }

  async function loadContactMessages() {
    if (!supabase || !isAdmin) return;
    const { data, error } = await supabase
      .from("contact_messages")
      .select("id,customer_name,category,email,phone,message,status,created_at")
      .order("created_at", { ascending: false });
    if (error) {
      setNotice("تعذر تحميل الاستفسارات والشكاوى. تحقق من صلاحيات المدير.");
      return;
    }
    const rows = (data ?? []) as ContactMessage[];
    setContactMessages(rows);
    setContactDrafts(Object.fromEntries(rows.map((item) => [item.id, item.status])));
  }

  async function saveContactMessage(item: ContactMessage) {
    if (!supabase) return;
    const status = contactDrafts[item.id];
    if (!CONTACT_STATUSES.some((option) => option.value === status)) {
      setNotice("حالة الرسالة غير صحيحة.");
      return;
    }
    setSavingContactId(item.id);
    setNotice("");
    const { error } = await supabase
      .from("contact_messages")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", item.id);
    if (error) {
      setNotice("تعذر حفظ حالة الرسالة. تحقق من صلاحيات المدير.");
    } else {
      setNotice("تم تحديث حالة الرسالة.");
      await loadContactMessages();
    }
    setSavingContactId(null);
  }

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setLoginLoading(true);
    setNotice("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setNotice("تعذر تسجيل الدخول. تأكد من البريد الإلكتروني وكلمة المرور.");
    setLoginLoading(false);
  }

  async function saveOrder(order: Order) {
    if (!supabase) return;
    const draft = drafts[order.id];
    const sold = Number(draft?.sold_quantity);
    if (!Number.isInteger(sold) || sold < 0 || sold > order.quantity) {
      setNotice("الكمية المباعة يجب أن تكون رقماً صحيحاً من صفر وحتى الكمية المطلوبة.");
      return;
    }
    if (draft.status === "delivered" && sold < 1) {
      setNotice("لا يمكن تسجيل الطلب كمُسلّم دون تسجيل كمية تم بيعها وتسليمها فعلياً.");
      return;
    }
    setSavingId(order.id);
    setNotice("");
    const { error } = await supabase.from("orders").update({
      status: draft.status,
      sold_quantity: sold,
    }).eq("id", order.id);
    if (error) {
      setNotice("لم يتم حفظ التعديل. تحقق من صلاحيات المدير في قاعدة البيانات.");
    } else {
      setNotice("تم تحديث الطلب بنجاح.");
      await loadOrders();
    }
    setSavingId(null);
  }

  function exportCsv() {
    const headers = ["رقم الطلب", "الاسم", "الجوال", "العلامة", "حجم العبوة (مل)", "عدد الحبات بالكرتون", "الكمية المطلوبة", "سعر الكرتون شامل العمولة", "الإجمالي", "الكمية المسلّمة", "الحي", "الحالة", "العمولة (ر.س)", "تاريخ الطلب"];
    const rows = visibleOrders.map((order) => [
      order.reference_code ?? "",
      order.customer_name,
      order.phone,
      order.brand,
      order.volume_ml,
      order.bottles_per_carton,
      order.quantity,
      order.supplier_price_per_carton === null ? "" : Number(order.supplier_price_per_carton) + Number(order.commission_per_carton || 2),
      order.customer_total ?? "",
      order.status === "delivered" ? order.sold_quantity : 0,
      order.district,
      order.status,
      order.commission_amount,
      new Date(order.created_at).toISOString(),
    ]);
    const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rawa-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    setOrders([]);
  }

  const visibleOrders = orders.filter((order) => {
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [
      order.reference_code ?? "",
      order.customer_name,
      order.phone,
      order.district,
      order.brand,
    ].some((value) => value.toLowerCase().includes(query));
    return matchesSearch && (statusFilter === "all" || order.status === statusFilter);
  });

  const deliveredCount = orders.filter((order) => order.status === "delivered").length;
  const commissionTotal = orders.reduce((sum, order) => sum + Number(order.commission_amount || 0), 0);

  if (checking) {
    return <main className="admin-shell"><div className="admin-panel">جارٍ التحقق من جلسة الدخول...</div></main>;
  }

  if (!supabase) {
    return <main className="admin-shell"><div className="admin-panel"><h1>إعدادات قاعدة البيانات غير مكتملة</h1><p>أضف متغيرات Supabase في إعدادات الاستضافة ثم أعد نشر الموقع.</p></div></main>;
  }

  if (!session) {
    return (
      <main className="admin-shell">
        <form onSubmit={signIn} className="admin-login">
          <div className="admin-icon"><ShieldCheck size={28} /></div>
          <p className="admin-kicker">RAWA MANAGEMENT</p>
          <h1>دخول الإدارة</h1>
          <p className="admin-muted">هذه الصفحة مخصصة لإدارة طلبات رواء.</p>
          <label>البريد الإلكتروني<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" /></label>
          <label>كلمة المرور<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="كلمة المرور" /></label>
          {notice && <p className="admin-notice">{notice}</p>}
          <button className="admin-primary" disabled={loginLoading}>{loginLoading ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}</button>
          <a className="admin-back" href="/">العودة إلى موقع رواء</a>
        </form>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="admin-shell">
        <div className="admin-panel">
          <h1>ليس لديك صلاحية الإدارة</h1>
          <p>الحساب مسجل الدخول، لكنه لا يحمل دور admin في بيانات الحساب.</p>
          <button className="admin-primary" onClick={signOut}>تسجيل الخروج</button>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-dashboard" dir="rtl">
      <header className="admin-topbar">
        <div><p className="admin-kicker">RAWA / ADMIN</p><h1>إدارة الطلبات</h1></div>
        <div className="admin-actions">
          <button className="admin-outline" onClick={enableBrowserNotifications}>{notificationPermission === "granted" ? "إشعارات المتصفح مفعّلة" : "تفعيل إشعارات الجهاز"}</button><button className="admin-outline" onClick={exportCsv} disabled={visibleOrders.length === 0}><Download size={16} /> تصدير CSV</button><button className="admin-outline" onClick={() => { void loadOrders(); void loadContactMessages(); }} disabled={loadingOrders}><RefreshCw size={16} /> تحديث</button>
          <button className="admin-outline" onClick={() => void signOut()}><LogOut size={16} /> خروج</button>
        </div>
      </header>

      {newOrderAlerts.length > 0 && <section className="admin-list-panel" aria-live="polite" style={{ marginBottom: 18, border: "1px solid #16a34a" }}>
        <div className="admin-list-heading"><div><h2>طلبات جديدة وصلت</h2><p>تم اكتشاف {newOrderAlerts.length} طلب جديد منذ فتح لوحة الإدارة.</p></div><button className="admin-outline" onClick={() => setNewOrderAlerts([])}>إخفاء التنبيهات</button></div>
        <div className="admin-order-list">{newOrderAlerts.map((order) => <article className="admin-order" key={order.id}><div className="admin-order-head"><div><strong>{order.customer_name}</strong><span>{order.reference_code || "طلب جديد"}</span></div><time>{new Date(order.created_at).toLocaleString("ar-SA")}</time></div><div className="admin-order-details"><span><b>الجوال:</b> {order.phone}</span><span><b>العلامة:</b> {order.brand}</span><span><b>الكمية:</b> {order.quantity} كرتون</span><span><b>الحي:</b> {order.district}</span></div></article>)}</div>
      </section>}

      <section className="admin-stats">
        <article><span>إجمالي الطلبات</span><strong>{orders.length}</strong></article>
        <article><span>طلبات تم توصيلها</span><strong>{deliveredCount}</strong></article>
        <article><span>العمولات المستحقة المسجلة</span><strong>{commissionTotal.toLocaleString("ar-SA")} <small>ر.س</small></strong></article>
      </section>

      <section className="admin-list-panel">
        <div className="admin-list-heading"><div><h2>الطلبات الواردة</h2><p>سجّل الكمية التي تم بيعها وتسليمها فعلياً، ثم حدّث حالة الطلب إلى تم التوصيل لاحتساب العمولة.</p></div><span className="admin-count">{visibleOrders.length} طلب</span></div>
        <div className="admin-filters">
          <label className="admin-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ابحث بالاسم أو الجوال أو رقم الطلب أو الحي" /></label>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">كل الحالات</option>{STATUSES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
        </div>
        {notice && <p className="admin-notice">{notice}</p>}
        {loadingOrders ? <p className="admin-empty">جارٍ تحميل الطلبات...</p> : visibleOrders.length === 0 ? <p className="admin-empty">لا توجد طلبات مطابقة حالياً.</p> : (
          <div className="admin-order-list">
            {visibleOrders.map((order) => {
              const draft = drafts[order.id] ?? { status: order.status, sold_quantity: String(order.sold_quantity ?? 0) };
              return (
                <article className="admin-order" key={order.id}>
                  <div className="admin-order-head"><div><strong>{order.customer_name}</strong><span>{order.reference_code || "طلب بدون رقم مرجعي"}</span></div><time>{new Date(order.created_at).toLocaleString("ar-SA")}</time></div>
                  <div className="admin-order-details">
                    <span><b>الجوال:</b> <a href={`tel:${order.phone}`}>{order.phone}</a></span>
                    <span><b>العلامة:</b> {order.brand}</span>
                    <span><b>حجم العبوة:</b> {order.volume_ml ?? "—"} مل</span>
                    <span><b>عدد الحبات بالكرتون:</b> {order.bottles_per_carton ?? "—"} حبة</span>
                    <span><b>المطلوب:</b> {order.quantity} كرتون</span>
                    <span><b>سعر الكرتون شامل العمولة:</b> {order.supplier_price_per_carton === null ? "غير محدد" : `${(Number(order.supplier_price_per_carton) + Number(order.commission_per_carton || 2)).toLocaleString("ar-SA")} ر.س`}</span>
                    <span><b>إجمالي الطلب:</b> {order.customer_total === null ? "غير محدد" : `${Number(order.customer_total).toLocaleString("ar-SA")} ر.س`}</span>
                    <span><b>الحي:</b> {order.district}</span>
                    <span className="admin-location"><b>الموقع:</b> {order.delivery_location}</span>
                    {order.notes && <span className="admin-location"><b>ملاحظات:</b> {order.notes}</span>}
                  </div>
                  <div className="admin-edit-row">
                    <label>حالة الطلب<select value={draft.status} onChange={(event) => setDrafts((current) => ({ ...current, [order.id]: { ...draft, status: event.target.value } }))}>{STATUSES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
                    <label>الكمية المباعة فعلياً<input type="number" min="0" max={order.quantity} step="1" value={draft.sold_quantity} onChange={(event) => setDrafts((current) => ({ ...current, [order.id]: { ...draft, sold_quantity: event.target.value } }))} /></label>
                    <div className="admin-commission"><span>العمولة المسجلة</span><strong>{Number(order.commission_amount || 0).toLocaleString("ar-SA")} ر.س</strong></div>
                    <button className="admin-save" onClick={() => void saveOrder(order)} disabled={savingId === order.id}>{savingId === order.id ? "جارٍ الحفظ..." : "حفظ التعديلات"}</button>
                  </div>
                  {draft.status === "delivered" && <p className="admin-hint">العمولة بعد الحفظ: {(Number(draft.sold_quantity || 0) * Number(order.commission_per_carton || 2)).toLocaleString("ar-SA")} ر.س</p>}
                </article>
              );
            })}
          </div>
        )}
      </section>
      <section className="admin-list-panel" style={{ marginTop: 18 }}>
        <div className="admin-list-heading"><div><h2>الاستفسارات والشكاوى</h2><p>رسائل العملاء الواردة من نموذج التواصل في الموقع.</p></div><span className="admin-count">{contactMessages.filter((item) => item.status === "new").length} جديدة</span></div>
        {contactMessages.length === 0 ? <p className="admin-empty">لا توجد رسائل واردة حالياً.</p> : (
          <div className="admin-order-list">
            {contactMessages.map((item) => (
              <article className="admin-order" key={item.id}>
                <div className="admin-order-head"><div><strong>{item.customer_name || "بدون اسم"}</strong><span>{CONTACT_CATEGORIES[item.category]}</span></div><time>{new Date(item.created_at).toLocaleString("ar-SA")}</time></div>
                <div className="admin-order-details">
                  {item.email && <span><b>البريد:</b> <a href={`mailto:${item.email}`}>{item.email}</a></span>}
                  {item.phone && <span><b>الجوال:</b> <a href={`tel:${item.phone}`}>{item.phone}</a></span>}
                  <span className="admin-location"><b>الرسالة:</b> {item.message}</span>
                </div>
                <div className="admin-edit-row">
                  <label>حالة الرسالة<select value={contactDrafts[item.id] ?? item.status} onChange={(event) => setContactDrafts((current) => ({ ...current, [item.id]: event.target.value }))}>{CONTACT_STATUSES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
                  <button className="admin-save" onClick={() => void saveContactMessage(item)} disabled={savingContactId === item.id}>{savingContactId === item.id ? "جارٍ الحفظ..." : "حفظ الحالة"}</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      <footer className="admin-footer"><a href="/">رواء RAWA</a><span>بيانات العملاء مخصصة لمعالجة الطلبات فقط.</span></footer>
    </main>
  );
}

import Link from "next/link";

export const metadata = {
  title: "الشروط والأحكام | رواء",
  description: "شروط استخدام منصة رواء لطلبات المياه بالجملة.",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12" dir="rtl">
      <article className="mx-auto max-w-3xl rounded-3xl bg-white p-6 shadow-sm sm:p-10">
        <Link href="/" className="text-sm font-bold text-blue-700">← العودة إلى رواء</Link>
        <p className="mt-8 text-sm font-bold text-blue-700">RAWA</p>
        <h1 className="mt-2 text-3xl font-black text-slate-950">الشروط والأحكام</h1>
        <p className="mt-3 text-sm text-slate-500">آخر تحديث: 27 ديسمبر 2026</p>
        <div className="mt-8 space-y-6 text-sm leading-8 text-slate-700">
          <section><h2 className="text-lg font-extrabold text-slate-900">1. طبيعة الخدمة</h2><p>توفر رواء وسيلة إلكترونية لإرسال طلبات شراء مياه بالجملة في جدة وتحويلها إلى المورد. إرسال الطلب لا يُعد قبولاً نهائياً للبيع ولا تأكيداً لتوفر المنتجات أو السعر أو موعد التسليم.</p></section>
          <section><h2 className="text-lg font-extrabold text-slate-900">2. تأكيد الطلب</h2><p>يتواصل المورد مع العميل لمراجعة الكمية والتوفر والسعر ورسوم التوصيل والعنوان والموعد. لا يصبح الاتفاق نهائياً إلا بعد تأكيد التفاصيل بين العميل والمورد. يجب على العميل التأكد من صحة رقم الجوال والعنوان والكمية المدخلة.</p></section>
          <section><h2 className="text-lg font-extrabold text-slate-900">3. دور المورد والتسليم</h2><p>المورد هو المسؤول عن تأكيد البيع وتوفير المنتجات والتوصيل والتحصيل وإصدار ما يلزم من مستندات البيع، وعن معالجة ما يتعلق بجودة المنتجات أو النقص أو التأخير أو الاسترجاع وفق الأنظمة والاتفاق مع العميل. لا تستلم رواء قيمة الطلب ولا تنفذ التوصيل في نموذج التشغيل الحالي.</p></section>
          <section><h2 className="text-lg font-extrabold text-slate-900">4. الاستخدام المقبول</h2><p>يلتزم المستخدم بتقديم معلومات صحيحة، وعدم إرسال طلبات وهمية أو متكررة بقصد الإساءة، وعدم محاولة الوصول غير المصرح به إلى لوحة الإدارة أو بيانات الآخرين أو تعطيل الخدمة.</p></section>
          <section><h2 className="text-lg font-extrabold text-slate-900">5. الخصوصية</h2><p>تخضع البيانات الشخصية لسياسة الخصوصية المنشورة في <Link href="/privacy" className="font-bold text-blue-700 underline">صفحة سياسة الخصوصية</Link>. بإرسال الطلب، يقر المستخدم بموافقته على استخدام بياناته ومشاركة البيانات اللازمة مع المورد لمعالجة الطلب والتواصل بشأنه.</p></section>
          <section><h2 className="text-lg font-extrabold text-slate-900">6. توفر الخدمة والتعديلات</h2><p>قد تتوقف المنصة مؤقتاً للصيانة أو التحديث، وقد تتغير خصائصها أو نطاق التغطية. نطاق الخدمة المعلن حالياً هو جدة، وتظل إمكانية تلبية كل طلب خاضعة لتأكيد المورد.</p></section>
          <section><h2 className="text-lg font-extrabold text-slate-900">7. التواصل والتحديثات</h2><p>تُنشر أي تعديلات على هذه الشروط في هذه الصفحة. يجب استكمال بيانات التواصل الرسمية وهوية المشغل وبيانات المورد قبل الإطلاق التجاري.</p></section>
          <p className="rounded-xl bg-amber-50 p-4 text-amber-900">هذه شروط أولية للتشغيل وليست بديلاً عن المراجعة القانونية أو استكمال بيانات المنشأة والتراخيص والالتزامات النظامية ذات الصلة.</p>
        </div>
      </article>
    </main>
  );
}

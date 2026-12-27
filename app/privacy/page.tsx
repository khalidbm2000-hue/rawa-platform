import Link from "next/link";

export const metadata = {
  title: "سياسة الخصوصية | رواء",
  description: "كيف تجمع رواء بيانات طلبات المياه وتستخدمها وتحميها.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12" dir="rtl">
      <article className="mx-auto max-w-3xl rounded-3xl bg-white p-6 shadow-sm sm:p-10">
        <Link href="/" className="text-sm font-bold text-blue-700">← العودة إلى رواء</Link>
        <p className="mt-8 text-sm font-bold text-blue-700">RAWA</p>
        <h1 className="mt-2 text-3xl font-black text-slate-950">سياسة الخصوصية</h1>
        <p className="mt-3 text-sm text-slate-500">آخر تحديث: 27 ديسمبر 2026</p>
        <div className="mt-8 space-y-6 text-sm leading-8 text-slate-700">
          <section><h2 className="text-lg font-extrabold text-slate-900">1. من نحن</h2><p>رواء منصة لاستقبال طلبات كراتين مياه الشرب بالجملة في جدة وتحويل بيانات الطلب إلى المورد ليتواصل مع العميل بشأن التوفر والتسليم. رواء ليست جهة التوصيل أو البائع النهائي في نموذج التشغيل الحالي.</p></section>
          <section><h2 className="text-lg font-extrabold text-slate-900">2. البيانات التي نجمعها</h2><p>قد نجمع الاسم ورقم الجوال والعلامة التجارية والكمية المطلوبة والحي والعنوان أو رابط الموقع والملاحظات التي يضيفها العميل، إضافة إلى رقم مرجعي للطلب ووقت إنشائه وحالته.</p></section>
          <section><h2 className="text-lg font-extrabold text-slate-900">3. لماذا نستخدم البيانات؟</h2><p>نستخدم البيانات لاستلام الطلب ومراجعته وتحويل المعلومات اللازمة إلى المورد كي يتواصل مع العميل لتأكيد التوفر والكمية وموعد ومكان التسليم، ولمتابعة حالة الطلب ومعالجة الاستفسارات والنزاعات وتحسين الخدمة.</p></section>
          <section><h2 className="text-lg font-extrabold text-slate-900">4. مشاركة البيانات</h2><p>تُشارك بيانات الطلب اللازمة مع المورد لغرض معالجة الطلب والتواصل بشأنه، وذلك بعد موافقة العميل في نموذج الإرسال. لا ينبغي استخدام البيانات لأغراض تسويقية مستقلة أو مشاركتها مع أطراف أخرى إلا وفق أساس نظامي مناسب.</p></section>
          <section><h2 className="text-lg font-extrabold text-slate-900">5. الحفظ والحماية</h2><p>نتخذ تدابير تقنية وتنظيمية معقولة لحماية البيانات وتقييد الوصول إليها على من يحتاجها لإدارة الطلبات. نحتفظ بالبيانات للمدة اللازمة لتشغيل الخدمة والوفاء بالالتزامات النظامية وتسوية المطالبات، ثم نحذفها أو نتلفها أو نزيل ما يحدد هوية أصحابها متى لم تعد هناك حاجة مشروعة للاحتفاظ بها.</p></section>
          <section><h2 className="text-lg font-extrabold text-slate-900">6. حقوق صاحب البيانات</h2><p>يمكن لصاحب البيانات طلب معرفة البيانات المتعلقة به أو تصحيحها أو طلب إتلافها متى انطبقت الشروط والاستثناءات النظامية. يرجى التواصل مع إدارة رواء عبر قناة التواصل الرسمية التي توفرها المنصة عند إطلاقها.</p></section>
          <section><h2 className="text-lg font-extrabold text-slate-900">7. التحديثات</h2><p>قد تُحدّث هذه السياسة عند تغيير الخدمة أو المتطلبات النظامية. ستُنشر النسخة المحدثة في هذه الصفحة مع تاريخ التحديث.</p></section>
          <p className="rounded-xl bg-amber-50 p-4 text-amber-900">هذه صياغة تشغيلية أولية وليست مراجعة قانونية نهائية. يجب استكمال بيانات مسؤول الخصوصية وقنوات استقبال الطلبات ومراجعتها قبل الإطلاق التجاري.</p>
        </div>
      </article>
    </main>
  );
}

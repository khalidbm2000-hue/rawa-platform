import type { Metadata } from "next";
import "./globals.css";
import "./modern.css";

export const metadata: Metadata = {
  title: "رواء | مياهك بخطوة أسهل",
  description: "اختر من مجموعة من العلامات التجارية للمياه وأرسل طلبك بسهولة عبر منصة رواء في جدة.",
  applicationName: "RAWA",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}

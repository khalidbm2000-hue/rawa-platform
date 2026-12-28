import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "رواء | مياهك بخطوة أسهل",
  description: "أرسل طلب مياه صفا في جدة بسهولة عبر منصة رواء.",
  applicationName: "RAWA",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}

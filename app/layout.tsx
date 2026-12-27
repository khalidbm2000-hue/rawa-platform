import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "رواء | طلبات المياه بالجملة",
  description: "اطلب كراتين المياه بالجملة في جدة بسهولة عبر رواء.",
  applicationName: "RAWA",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}

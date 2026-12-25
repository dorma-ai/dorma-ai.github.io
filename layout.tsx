import "./globals.css";

export const metadata = {
  title: "DORMA | مشاور هوشمند تحصیلی",
  description: "برنامه‌ریزی و مشاوره تحصیلی هوشمند",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}

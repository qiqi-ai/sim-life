import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "模拟人生 | Sim Life",
  description: "模拟人生应用首页，支持通过 SecondMe 登录读取个人信息",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  );
}

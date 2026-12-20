import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Delta Software LTD — ISP ইন্টারনেট সেবা",
  description:
    "Delta Software LTD — বিশ্বস্ত ISP সেবা, ২৪/৭ AI কাস্টমার সাপোর্ট এজেন্ট, ফাইবার ইন্টারনেট সংযোগ ও কর্পোরেট সমাধান।",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}

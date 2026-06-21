import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CTC to In-Hand Salary Calculator",
  description:
    "Turn your CTC offer into an honest monthly in-hand number — EPF, professional tax, and both tax regimes accounted for.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

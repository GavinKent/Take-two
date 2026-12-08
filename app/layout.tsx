import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Take Two — To-do list",
  description: "A to-do list with estimated hours for each task",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

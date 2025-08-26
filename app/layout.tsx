
import "./../styles/globals.css";
import type { ReactNode } from "react";

export const metadata = { title: "Dominion AI Mock", description: "Courtroom-ready AI for Indian Law" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { IndexLink } from "./_nav/IndexLink";

// One family for display and text. The width axis carries the display voice:
// headlines are set at 125% width (the approved setting), text at 100%.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Meridian · Design work",
  description: "Meridian's brand guidelines (v3, One Light), landing-page sections and the explorations behind them.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} antialiased`}>
      <body>
        {children}
        <IndexLink />
      </body>
    </html>
  );
}

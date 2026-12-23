import type { Metadata } from "next";
import { IBM_Plex_Sans, Nunito } from "next/font/google";
import "./globals.css";

const display = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["600", "700", "800"] });
const plex = IBM_Plex_Sans({ variable: "--font-plex", subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  title: "bict: the heated garment that watches over the wearer",
  description: "bict keeps the wearer warm zone by zone and shows care teams skin temperature, heart rate and alerts in real time.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${plex.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}

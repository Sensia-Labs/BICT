import type { Metadata } from "next";
import { Bricolage_Grotesque, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const plex = IBM_Plex_Sans({ variable: "--font-plex", subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  title: "B-ICT: the heated garment that watches over the wearer",
  description: "B-ICT keeps the wearer warm zone by zone and shows care teams skin temperature, heart rate and alerts in real time.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${plex.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}

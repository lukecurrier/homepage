import type { Metadata } from "next";
import { Alegreya_Sans, DM_Sans, Eczar } from "next/font/google";
import { GoogleTagManager } from "@next/third-parties/google";
import "./globals.css";

const fontOne = Eczar({
  variable: "--font-one",
  subsets: ["latin"],
  weight: "500",
});

const fontTwo = Alegreya_Sans({
  variable: "--font-two",
  subsets: ["latin"],
  weight: "400",
});

const fontThree = DM_Sans({
  variable: "--font-three",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Luke Currier",
  description: "Luke Currier's personal homepage",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fontOne.variable} ${fontTwo.variable} ${fontThree.variable} h-full antialiased`}
    >
      <GoogleTagManager gtmId="GTM-T79DKK4G" />
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
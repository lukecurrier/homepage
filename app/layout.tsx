import type { Metadata } from "next";
import { Alegreya_Sans, DM_Sans, Fraunces, Inknut_Antiqua, BioRhyme } from "next/font/google";
import { GoogleTagManager } from "@next/third-parties/google";
import "./globals.css";

const fontOne = Fraunces({
  variable: "--font-one",
  subsets: ["latin"],
  weight: "400",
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

const fontFour = Inknut_Antiqua({
  variable: "--font-three",
  subsets: ["latin"],
  weight: "400",
});

const fontFive = BioRhyme({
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
      className={`${fontOne.variable} ${fontTwo.variable} 
                  ${fontThree.variable} ${fontFour.variable} 
                  ${fontFive.variable} h-full antialiased`}
    >
      <GoogleTagManager gtmId="GTM-T79DKK4G" />
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
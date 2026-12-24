import { Geist, Geist_Mono } from "next/font/google";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });

export const fontClasses = `${geist.variable} ${geistMono.variable}`;

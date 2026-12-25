import { Bagel_Fat_One, Cormorant_SC, Hanken_Grotesk } from "next/font/google";

/** Place names and signs. */
export const display = Bagel_Fat_One({ weight: "400", subsets: ["latin"], variable: "--font-place" });
/** The engraved lettering on the front of the card. */
export const cover = Cormorant_SC({ weight: "600", subsets: ["latin"], variable: "--font-cover" });
/** Everything else. */
export const text = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-text" });

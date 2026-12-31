import { Bodoni_Moda, Cormorant_Garamond, Oswald } from "next/font/google";

// For the brand initials in the header only.
// The opsz axis gives fine, sharp strokes at big sizes.
export const bodoni = Bodoni_Moda({ subsets: ["latin"], axes: ["opsz"] });

// For the footer only.
export const oswald = Oswald({ subsets: ["latin"], preload: false });
export const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], preload: false });

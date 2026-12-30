import { Bodoni_Moda } from "next/font/google";

// For the brand name only: the initials in the header and the large name behind the footer.
// The opsz axis gives fine, sharp strokes at big sizes.
export const bodoni = Bodoni_Moda({ subsets: ["latin"], axes: ["opsz"] });

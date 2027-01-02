import Image from "next/image";

/** The Digital Heroes credit. Pass light when it sits on a dark background. */
export function MadeBy({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <p>
        Made with <span aria-label="love">❤️</span> by{" "}
        <a href="https://digitalheroesco.com/" className="font-semibold hover:underline">
          Digital Heroes
        </a>
      </p>
      <a href="https://digitalheroesco.com/" aria-label="Digital Heroes website">
        <Image src={`/brand/digital-heroes-${light ? "dark" : "light"}.webp`} alt="Digital Heroes" width={96} height={36} />
      </a>
    </div>
  );
}

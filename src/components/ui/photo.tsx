import Image from "next/image";

/** Fills its box, so set the size or aspect ratio with className. */
export function Photo({
  src,
  alt,
  className = "",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  position = "center",
  preload = false,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  position?: string;
  preload?: boolean;
}) {
  return (
    <div data-photo className={`relative overflow-hidden bg-tan ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        preload={preload}
        className="object-cover"
        style={{ objectPosition: position }}
      />
    </div>
  );
}

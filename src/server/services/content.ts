import { cache } from "react";
import { PHOTOS, type PhotoId } from "@/lib/site";
import { connectToDatabase } from "@/server/db/mongodb";
import { Content } from "@/server/models/content";
import { DEFAULT_CONTENT, type SiteContent } from "./default-content";

const KEY = "site";

export const getContent = cache(async (): Promise<SiteContent> => {
  try {
    await connectToDatabase();
    const saved = await Content.findOne({ key: KEY }).lean();
    return { ...DEFAULT_CONTENT, ...(saved?.data as Partial<SiteContent> | undefined) };
  } catch (error) {
    console.error("Could not load site content, using defaults:", error);
    return DEFAULT_CONTENT;
  }
});

export async function updateContent(changes: Partial<SiteContent>) {
  await connectToDatabase();
  const set = Object.fromEntries(
    Object.entries(changes).map(([field, value]) => [`data.${field}`, value]),
  );
  await Content.updateOne({ key: KEY }, { $set: set }, { upsert: true });
}

export function photo(content: SiteContent, id: PhotoId) {
  return { src: content.photos[id] ?? PHOTOS[id].src, alt: PHOTOS[id].alt };
}

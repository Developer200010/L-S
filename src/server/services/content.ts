import { unstable_cache } from "next/cache";
import { cache } from "react";
import { PHOTOS, type PhotoId } from "@/lib/site";
import { connectToDatabase } from "@/server/db/mongodb";
import { Content } from "@/server/models/content";
import { DEFAULT_CONTENT, type SiteContent } from "./default-content";

const KEY = "site";

/** Expire this after every change to the content. */
export const CONTENT_TAG = "site-content";

/** Shared by all visitors, because nearly every page needs it and it rarely changes. A failure is never kept. */
const readSaved = unstable_cache(
  async () => {
    await connectToDatabase();
    const saved = await Content.findOne({ key: KEY }).select("data").lean();
    return (saved?.data ?? {}) as Partial<SiteContent>;
  },
  [CONTENT_TAG],
  { tags: [CONTENT_TAG], revalidate: 300 },
);

export const getContent = cache(async (): Promise<SiteContent> => {
  try {
    return { ...DEFAULT_CONTENT, ...(await readSaved()) };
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

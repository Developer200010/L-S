import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const PATHS = [
  "",
  "/services",
  "/tax-season",
  "/llc-ein",
  "/book",
  "/necessary-forms",
  "/upload-documents",
  "/pay",
  "/cover-letter",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({ url: `${SITE_URL}${path}` }));
}

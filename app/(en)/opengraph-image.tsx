import { OG_SIZE, ogImage } from "@/components/OgImage";
import { getProfile } from "@/lib/profile";

// Social preview of the English page (the French page has its own).
// generateImageMetadata (not `export const alt`): the alt text is content,
// read from the database.
export async function generateImageMetadata() {
  const { site } = await getProfile("en");
  return [{ id: "cards", alt: site.og_alt, size: OG_SIZE, contentType: "image/png" }];
}

export default function Image() {
  return ogImage("en");
}

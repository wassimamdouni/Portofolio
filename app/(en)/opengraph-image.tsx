import { OG_SIZE, ogImage } from "@/components/OgImage";
import { getProfile } from "@/lib/profile";

// Social preview of the English page (the French page has its own).
export const alt = getProfile("en").site.og_alt;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("en");
}

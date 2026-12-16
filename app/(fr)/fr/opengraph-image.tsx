import { OG_SIZE, ogImage } from "@/components/OgImage";
import { getProfile } from "@/lib/profile";

// Social preview of the French page.
export const alt = getProfile("fr").site.og_alt;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("fr");
}

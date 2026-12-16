import { ImageResponse } from "next/og";
import { StarIcon } from "@/components/hero/CardIcon";

// Home-screen icon for iPhone: the favicon's card on the cream table.
// Opaque background: iOS fills transparent pixels with black.

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f7f1e6",
        }}
      >
        <div
          style={{
            width: 104,
            height: 140,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 16,
            background: "#fbf7ee",
            border: "8px solid #b3261e",
            boxShadow: "0 8px 18px rgba(27, 36, 51, 0.18)",
          }}
        >
          <StarIcon size={60} style={{ color: "#b3261e" }} />
        </div>
      </div>
    ),
    size,
  );
}

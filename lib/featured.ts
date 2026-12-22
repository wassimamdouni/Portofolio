// Featured projects in "Selected work", per card (lens). Edit this list to
// change them: project ids as in the admin ("Link id"), in order. The first is
// the large card, the other two share the row below it.
// A project that is not published is skipped. No project may appear twice in
// one list (the check in lib/profile.ts fails the build otherwise).

import type { CardId } from "./types";

export const FEATURED_BY_LENS: Record<CardId, readonly string[]> = {
  "data-ai": ["chest-xray", "crop-classification", "arabic-hate-speech"],
  mobile: ["body-gym", "neapolis-car", "sbc-conferences"],
  iot: ["smart-room", "flow-controller", "control-the-class"],
  web: ["resto-reservation", "sbc-conferences", "neapolis-car"],
  joker: ["chest-xray", "neapolis-car", "smart-room"],
};

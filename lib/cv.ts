/**
 * Address of the CV, or "" while public/wassim-amdouni-cv.pdf does not exist:
 * the CV buttons are then left out. Checked at build time (next.config.ts).
 */
export const CV_URL = process.env.CV_URL ?? "";

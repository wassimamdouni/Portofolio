// Reads a video in the browser before it is uploaded: is it an MP4 that every
// browser plays, what size is its picture, and a frame for the preview.
// Client only.

const PREVIEW_MAX_WIDTH = 1600;
const NOT_PLAYABLE = "This browser cannot play the file. Export it again as MP4 (H.264).";

/** The reason an MP4 cannot be used, or null. Reads only its index, not the whole file. */
export async function videoProblem(file: File): Promise<string | null> {
  const notMp4 = "The video must be an MP4 file.";
  let at = 0;
  let first = true;
  // An MP4 is a list of boxes: size (4 bytes), name (4 bytes), content.
  while (at + 8 <= file.size) {
    const head = new DataView(await file.slice(at, at + 16).arrayBuffer());
    const name = String.fromCharCode(head.getUint8(4), head.getUint8(5), head.getUint8(6), head.getUint8(7));
    if (first && name !== "ftyp") return notMp4;
    first = false;
    let size = head.getUint32(0);
    if (size === 1 && head.byteLength === 16) size = Number(head.getBigUint64(8));
    else if (size === 0) size = file.size - at;
    if (size < 8) return notMp4;
    if (name === "moov") {
      const index = new TextDecoder("latin1").decode(await file.slice(at, at + size).arrayBuffer());
      // iPhones film in HEVC, which many browsers do not play.
      return /avc[13]/.test(index) ? null : "This MP4 is not in H.264, so many browsers could not play it. Export it again as MP4 (H.264).";
    }
    at += size;
  }
  return notMp4;
}

function toJpeg(source: CanvasImageSource, width: number, height: number): Promise<Blob> {
  const scale = Math.min(1, PREVIEW_MAX_WIDTH / width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext("2d")!.drawImage(source, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The preview picture could not be made."))), "image/jpeg", 0.85),
  );
}

/** Size of the picture, and the frame at one second as a JPEG. */
export async function readVideo(file: File): Promise<{ width: number; height: number; preview: Blob }> {
  const video = document.createElement("video");
  const url = URL.createObjectURL(file);
  const wait = (event: string) =>
    new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(NOT_PLAYABLE)), 20_000);
      video.addEventListener(event, () => { clearTimeout(timer); resolve(); }, { once: true });
      video.addEventListener("error", () => { clearTimeout(timer); reject(new Error(NOT_PLAYABLE)); }, { once: true });
    });
  try {
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    const loaded = wait("loadeddata");
    video.src = url;
    await loaded;
    const { videoWidth: width, videoHeight: height } = video;
    if (!width || !height) throw new Error(NOT_PLAYABLE);
    const seeked = wait("seeked");
    video.currentTime = Math.min(1, video.duration / 2);
    await seeked;
    return { width, height, preview: await toJpeg(video, width, height) };
  } finally {
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(url);
  }
}

/** A picture chosen as the preview, as a JPEG that is not too large. */
export async function readPicture(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file).catch(() => null);
  if (!picture) throw new Error("This picture could not be read. Use a PNG, JPG or WebP file.");
  try {
    return await toJpeg(picture, picture.width, picture.height);
  } finally {
    picture.close();
  }
}

/**
 * Build-time helpers for Gallery screenshots from the admin (server only:
 * used in .astro frontmatter during `astro build`).
 */
import { inferRemoteSize } from 'astro:assets';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export interface ImageSize {
  width: number;
  height: number;
}

/** PNG: width and height sit at bytes 16-23 of the IHDR chunk. */
function pngSize(buf: Buffer): ImageSize | null {
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

/** JPEG: walk the markers to the first start-of-frame. */
function jpegSize(buf: Buffer): ImageSize | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < buf.length) {
    if (buf[offset] !== 0xff) return null;
    const marker = buf[offset + 1];
    const length = buf.readUInt16BE(offset + 2);
    const isFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (isFrame) return { width: buf.readUInt16BE(offset + 7), height: buf.readUInt16BE(offset + 5) };
    offset += 2 + length;
  }
  return null;
}

/**
 * The real pixel size of a Gallery screenshot, so it can be shown whole at
 * its natural aspect ratio without layout shift. Cloudinary uploads are
 * probed over the network; older images in this site's public/ folder are
 * read from disk. Returns null if the size can't be found.
 */
export async function galleryImageSize(url: string): Promise<ImageSize | null> {
  try {
    if (/^https?:\/\//.test(url)) {
      const { width, height } = await inferRemoteSize(url);
      return width && height ? { width, height } : null;
    }
    const buf = await readFile(join(process.cwd(), 'public', url));
    return pngSize(buf) ?? jpegSize(buf);
  } catch {
    return null;
  }
}

/**
 * A smaller, modern-format copy of a Cloudinary image (Cloudinary resizes on
 * the fly: f_auto picks AVIF/WebP for the browser, c_limit never upscales).
 * Other URLs are returned unchanged.
 */
export function resizedGalleryImage(url: string, width: number): string {
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  return url.replace('/upload/', `/upload/f_auto,q_auto,c_limit,w_${width}/`);
}

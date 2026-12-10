const MAX_IMAGE_DIMENSION = 1920;
const MIN_COMPRESS_BYTES = 200 * 1024;
const WEBP_QUALITY = 0.84;

function replaceFileExtension(fileName: string, nextExt: string): string {
  const dotIndex = fileName.lastIndexOf(".");
  if (dotIndex <= 0) {
    return `${fileName}.${nextExt}`;
  }
  return `${fileName.slice(0, dotIndex)}.${nextExt}`;
}

async function decodeImageDimensions(file: File): Promise<{
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, targetWidth: number, targetHeight: number) => void;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file);
    return {
      width: bitmap.width,
      height: bitmap.height,
      draw: (ctx, targetWidth, targetHeight) => {
        ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
      },
      cleanup: () => bitmap.close(),
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Image decode failed"));
      el.src = objectUrl;
    });

    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      draw: (ctx, targetWidth, targetHeight) => {
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      },
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}

export async function optimizeImageForUpload(file: File): Promise<File> {
  if (
    !file.type.startsWith("image/") ||
    file.type === "image/gif" ||
    file.type === "image/svg+xml" ||
    file.size < MIN_COMPRESS_BYTES
  ) {
    return file;
  }

  try {
    const decoded = await decodeImageDimensions(file);

    try {
      const largestEdge = Math.max(decoded.width, decoded.height);
      if (largestEdge <= 0) {
        return file;
      }

      const scale =
        largestEdge > MAX_IMAGE_DIMENSION
          ? MAX_IMAGE_DIMENSION / largestEdge
          : 1;
      const targetWidth = Math.max(1, Math.round(decoded.width * scale));
      const targetHeight = Math.max(1, Math.round(decoded.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        return file;
      }

      decoded.draw(ctx, targetWidth, targetHeight);

      const outputMime = "image/webp";
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, outputMime, WEBP_QUALITY);
      });

      if (!blob || blob.size === 0 || blob.size >= file.size) {
        return file;
      }

      const ext = blob.type === "image/webp" ? "webp" : "jpg";
      return new File([blob], replaceFileExtension(file.name, ext), {
        type: blob.type || outputMime,
        lastModified: file.lastModified,
      });
    } finally {
      decoded.cleanup();
    }
  } catch {
    return file;
  }
}

import { MAX_UPLOAD_BYTES, UPLOAD_TYPES } from "./constants";

const MAX_EDGE = 512;

export class ImageError extends Error {}

/** Shrinks a picture to ornament size, so a full-size phone photo can be used. GIFs are kept whole to stay animated. */
export async function prepareImage(file: File): Promise<Blob> {
    if (!UPLOAD_TYPES.includes(file.type)) throw new ImageError("ใช้ได้เฉพาะไฟล์ PNG, JPEG, WebP หรือ GIF");
    if (file.type === "image/gif") {
        if (file.size > MAX_UPLOAD_BYTES) throw new ImageError("ไฟล์ GIF ต้องมีขนาดไม่เกิน 2 MB");
        return file;
    }

    let bitmap: ImageBitmap;
    try {
        bitmap = await createImageBitmap(file);
    } catch {
        throw new ImageError("เปิดรูปนี้ไม่ได้ ลองใช้รูปอื่น");
    }
    const ratio = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    // Browsers that cannot write WebP fall back to PNG, which also keeps transparency
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.9));
    if (!blob || blob.size > MAX_UPLOAD_BYTES) throw new ImageError("ย่อรูปนี้ไม่สำเร็จ ลองใช้รูปอื่น");
    return blob;
}

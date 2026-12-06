/**
 * Memperkecil foto di peramban sebelum disimpan. Menggambar ulang ke kanvas membuang seluruh metadata EXIF
 * (termasuk koordinat GPS), sesuai aturan privasi lokasi lapak.
 */
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export async function cleanPhoto(file: File, maxSide = 900, quality = 0.72): Promise<string> {
  if (!PHOTO_TYPES.includes(file.type)) throw new Error('Format foto harus JPG, PNG, atau WebP.');
  if (file.size > MAX_PHOTO_BYTES) throw new Error('Ukuran foto maksimal 8 MB.');
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * scale));
  const h = Math.max(1, Math.round(bmp.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Peramban tidak mendukung pemrosesan foto.');
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  return canvas.toDataURL('image/jpeg', quality);
}

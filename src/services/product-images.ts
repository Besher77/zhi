import { getSupabaseClient } from "@/lib/supabase";

export const PRODUCT_IMAGES_BUCKET = "product-images";

const ALLOWED = new Set(["jpg", "jpeg", "png", "webp", "gif"]);

function extFrom(file: File): string {
  const fromName = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (ALLOWED.has(fromName)) return fromName === "jpg" ? "jpg" : fromName;
  const mime = file.type.split("/")[1]?.toLowerCase();
  if (mime === "jpeg" || mime === "jpg") return "jpg";
  if (mime && ALLOWED.has(mime)) return mime;
  return "jpg";
}

export type ProductImageUploadProgress = {
  completed: number;
  total: number;
  fileName: string;
};

export async function uploadProductImageFiles(
  files: File[],
  folderKey: string,
  options?: {
    onProgress?: (p: ProductImageUploadProgress) => void;
  },
): Promise<string[]> {
  const supabase = getSupabaseClient();
  const valid = files.filter((f) => f.type.startsWith("image/"));
  const total = valid.length;
  const urls: string[] = [];

  for (const file of valid) {
    const ext = extFrom(file);
    const path = `products/${folderKey}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .upload(path, file, { cacheControl: "3600", upsert: false });

    if (error) throw error;

    const { data } = supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .getPublicUrl(path);
    urls.push(data.publicUrl);
    options?.onProgress?.({
      completed: urls.length,
      total,
      fileName: file.name,
    });
  }

  return urls;
}

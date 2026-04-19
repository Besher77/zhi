import { getSupabaseClient } from "@/lib/supabase";

export const HERO_MEDIA_BUCKET = "hero-media";

const IMG = new Set(["jpg", "jpeg", "png", "webp", "gif"]);
const VID = new Set(["mp4", "webm"]);

function extFrom(file: File): string {
  const mime = file.type.split("/")[1]?.toLowerCase() ?? "";
  if (mime === "jpeg" || mime === "jpg") return "jpg";
  if (IMG.has(mime)) return mime;
  if (VID.has(mime)) return mime;
  const fromName = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  return fromName;
}

export async function uploadHeroMediaFile(
  file: File,
  folderKey: string,
): Promise<string> {
  const isVid = file.type.startsWith("video/");
  const isImg = file.type.startsWith("image/");
  if (!isVid && !isImg) {
    throw new Error("File must be an image or video");
  }
  const supabase = getSupabaseClient();
  const ext = extFrom(file);
  const path = `banners/${folderKey}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(HERO_MEDIA_BUCKET)
    .upload(path, file, { cacheControl: "3600", upsert: false });
  if (error) throw error;
  const { data } = supabase.storage.from(HERO_MEDIA_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

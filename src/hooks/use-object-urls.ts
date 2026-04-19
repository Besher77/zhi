import { useEffect, useState } from "react";

/** معاينات محلية لملفات قبل الرفع؛ تُحرّر عناوين blob تلقائياً */
export function useObjectUrls(files: File[]) {
  const [urls, setUrls] = useState<string[]>([]);

  useEffect(() => {
    const next = files.map((f) => URL.createObjectURL(f));
    setUrls(next);
    return () => {
      next.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [files]);

  return urls;
}

export type HeroMediaType = "image" | "video";

export type HeroBanner = {
  id: string;
  sortOrder: number;
  isActive: boolean;
  mediaType: HeroMediaType;
  mediaUrl: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  linkUrl: string;
  ctaLabelEn: string;
  ctaLabelAr: string;
  videoLoop: boolean;
};

export type HeroBannerInput = {
  sort_order?: number;
  is_active?: boolean;
  media_type: HeroMediaType;
  media_url: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  link_url: string;
  cta_label_en: string;
  cta_label_ar: string;
  video_loop: boolean;
};

import { useLanguage } from "@/contexts/LanguageContext";
import type { ProductUpsertBody } from "@/services/products";
import type { Category } from "@/services/categories";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  form: ProductUpsertBody;
  setForm: (fn: (f: ProductUpsertBody) => ProductUpsertBody) => void;
  categories: Category[];
}

export function ProductAdminFormFields({ form, setForm, categories }: Props) {
  const { t } = useLanguage();
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <Label>{t("admin.products.formNameEn")}</Label>
        <Input
          value={form.name_en}
          onChange={e => setForm(f => ({ ...f, name_en: e.target.value }))}
        />
      </div>
      <div>
        <Label>{t("admin.products.formNameAr")}</Label>
        <Input
          value={form.name_ar}
          onChange={e => setForm(f => ({ ...f, name_ar: e.target.value }))}
        />
      </div>
      <div className="sm:col-span-2">
        <Label>{t("admin.products.formDescEn")}</Label>
        <Textarea
          rows={2}
          value={form.desc_en}
          onChange={e => setForm(f => ({ ...f, desc_en: e.target.value }))}
        />
      </div>
      <div className="sm:col-span-2">
        <Label>{t("admin.products.formDescAr")}</Label>
        <Textarea
          rows={2}
          value={form.desc_ar}
          onChange={e => setForm(f => ({ ...f, desc_ar: e.target.value }))}
        />
      </div>
      <div>
        <Label>{t("admin.products.formPrice")}</Label>
        <Input
          type="number"
          min={0}
          step={0.01}
          value={form.price || ""}
          onChange={e =>
            setForm(f => ({ ...f, price: parseFloat(e.target.value) || 0 }))
          }
        />
      </div>
      <div>
        <Label>{t("admin.products.formDiscount")}</Label>
        <Input
          type="number"
          min={0}
          value={form.discount_percent ?? ""}
          onChange={e =>
            setForm(f => ({
              ...f,
              discount_percent: e.target.value
                ? parseFloat(e.target.value)
                : null,
            }))
          }
        />
      </div>
      <div className="sm:col-span-2">
        <Label>{t("admin.products.formCategory")}</Label>
        <select
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
          value={form.category_id || ""}
          onChange={e =>
            setForm(f => ({
              ...f,
              category_id: parseInt(e.target.value, 10) || 0,
            }))
          }
          required
        >
          <option value="">{t("admin.products.formCategoryPlaceholder")}</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>
              {c.nameEn} / {c.nameAr}
            </option>
          ))}
        </select>
      </div>
      <div>
        <Label>{t("admin.products.formSort")}</Label>
        <Input
          type="number"
          value={form.sort_order}
          onChange={e =>
            setForm(f => ({
              ...f,
              sort_order: parseInt(e.target.value, 10) || 0,
            }))
          }
        />
      </div>
      <div>
        <Label>{t("admin.products.formOrigin")}</Label>
        <Input
          value={form.origin ?? ""}
          onChange={e => setForm(f => ({ ...f, origin: e.target.value }))}
        />
      </div>
      <div>
        <Label>{t("admin.products.formWeight")}</Label>
        <Input
          value={form.weight ?? ""}
          onChange={e => setForm(f => ({ ...f, weight: e.target.value }))}
        />
      </div>
      <div className="sm:col-span-2">
        <Label>{t("admin.products.formRoast")}</Label>
        <Input
          value={form.roast ?? ""}
          onChange={e => setForm(f => ({ ...f, roast: e.target.value }))}
        />
      </div>
      <div className="sm:col-span-2 flex items-center gap-2">
        <input
          id="active"
          type="checkbox"
          checked={form.is_active}
          onChange={e =>
            setForm(f => ({ ...f, is_active: e.target.checked }))
          }
        />
        <Label htmlFor="active" className="font-normal cursor-pointer">
          {t("admin.products.formActiveStore")}
        </Label>
      </div>
    </div>
  );
}

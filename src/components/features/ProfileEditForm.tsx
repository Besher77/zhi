import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { updateProfileFullName } from "@/services/profile";
import { updateAuthFullName } from "@/services/auth";

const p = "profilePage";

type Props = {
  userId: string;
  initialName: string;
  email: string;
  phone: string | null | undefined;
  onSaved: () => Promise<void>;
  t: (key: string) => string;
};

export function ProfileEditForm({
  userId,
  initialName,
  email,
  phone,
  onSaved,
  t,
}: Props) {
  const { toast } = useToast();
  const [fullName, setFullName] = useState(initialName);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(initialName);
  }, [userId, initialName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = fullName.trim();
    if (trimmed.length < 2) {
      toast({
        title: t(`${p}.errorTitle`),
        description: t(`${p}.nameShort`),
        variant: "destructive",
      });
      return;
    }
    setSaving(true);
    const pr = await updateProfileFullName(userId, trimmed);
    if (!pr.ok) {
      setSaving(false);
      toast({
        title: t(`${p}.errorTitle`),
        description: pr.message,
        variant: "destructive",
      });
      return;
    }
    const au = await updateAuthFullName(trimmed);
    if (!au.ok) {
      setSaving(false);
      toast({
        title: t(`${p}.errorTitle`),
        description: au.message,
        variant: "destructive",
      });
      return;
    }
    await onSaved();
    setSaving(false);
    toast({
      title: t(`${p}.savedTitle`),
      description: t(`${p}.savedDesc`),
    });
  };

  const emailDisp = email?.trim() || t(`${p}.phoneNone`);
  const phoneDisp = phone?.trim() || t(`${p}.phoneNone`);

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-6">
      <div>
        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
          {t(`${p}.fullName`)}
        </Label>
        <Input
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder={t(`${p}.fullNamePh`)}
          className="mt-2 rounded-sm"
          autoComplete="name"
        />
      </div>
      <div className="space-y-1">
        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
          {t(`${p}.email`)}
        </Label>
        <p className="text-sm text-foreground py-2 border-b border-border/60">{emailDisp}</p>
      </div>
      <div className="space-y-1">
        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
          {t(`${p}.phone`)}
        </Label>
        <p className="text-sm text-foreground py-2 border-b border-border/60">{phoneDisp}</p>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">{t(`${p}.readOnlyHint`)}</p>
      <Button type="submit" className="rounded-sm w-full sm:w-auto" disabled={saving}>
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin me-2" />
            {t(`${p}.saving`)}
          </>
        ) : (
          t(`${p}.save`)
        )}
      </Button>
    </form>
  );
}

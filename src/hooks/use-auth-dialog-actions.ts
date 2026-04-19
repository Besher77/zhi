import { useCallback, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { ksaNationalToE164 } from "@/lib/saudi-phone";
import { useAuthDialogCore } from "./use-auth-dialog-core";

const p = "auth";

export function useAuthDialogActions(
  core: ReturnType<typeof useAuthDialogCore>,
  closeAuthDialog: () => void,
) {
  const { login, signup, sendPhoneOtp, verifyPhoneOtp } = useAuth();
  const { t } = useLanguage();
  const [, navigate] = useLocation();
  const ref = useRef(core);
  useEffect(() => {
    ref.current = core;
  }, [core]);

  const doneOk = useCallback(() => {
    ref.current.setSuccess(true);
    setTimeout(() => {
      closeAuthDialog();
      ref.current.reset();
    }, 1200);
  }, [closeAuthDialog]);

  const handleEmailSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const c = ref.current;
      c.setError("");
      c.setLoading(true);
      if (c.tab === "login") {
        const result = await login(c.email, c.password);
        c.setLoading(false);
        if (!result.success) {
          c.setError(result.error || t(`${p}.genericError`));
          return;
        }
        if (result.isAdmin) {
          closeAuthDialog();
          c.reset();
          navigate("/admin");
          return;
        }
        doneOk();
        return;
      }
      if (c.name.trim().length < 2) {
        c.setError(t(`${p}.nameShort`));
        c.setLoading(false);
        return;
      }
      const result = await signup(c.name, c.email, c.password);
      c.setLoading(false);
      if (!result.success) {
        c.setError(result.error || t(`${p}.genericError`));
        return;
      }
      if (result.needsEmailConfirmation) {
        c.setEmailConfirmation(true);
        return;
      }
      if (result.isAdmin) {
        closeAuthDialog();
        c.reset();
        navigate("/admin");
        return;
      }
      doneOk();
    },
    [login, signup, t, closeAuthDialog, navigate, doneOk],
  );

  const handlePhoneSend = useCallback(async () => {
    const c = ref.current;
    c.setError("");
    const e164 = ksaNationalToE164(c.nationalPhone);
    if (!e164) {
      c.setError(t(`${p}.phoneInvalid`));
      return;
    }
    if (c.tab === "signup" && c.name.trim().length < 2) {
      c.setError(t(`${p}.nameShort`));
      return;
    }
    c.setLoading(true);
    const r = await sendPhoneOtp(e164, c.tab === "signup" ? c.name : undefined);
    c.setLoading(false);
    if (!r.success) {
      c.setError(r.error || t(`${p}.genericError`));
      return;
    }
    c.setPhoneE164(e164);
    c.setPhoneStep("otp");
    c.setOtp("");
  }, [sendPhoneOtp, t]);

  const handlePhoneVerify = useCallback(async () => {
    const c = ref.current;
    if (!c.phoneE164) return;
    c.setError("");
    c.setLoading(true);
    const result = await verifyPhoneOtp(c.phoneE164, c.otp);
    c.setLoading(false);
    if (!result.success) {
      c.setError(result.error || t(`${p}.genericError`));
      return;
    }
    if (result.isAdmin) {
      closeAuthDialog();
      c.reset();
      navigate("/admin");
      return;
    }
    doneOk();
  }, [verifyPhoneOtp, t, closeAuthDialog, navigate, doneOk]);

  const onAuthMethodChange = useCallback((m: "email" | "phone") => {
    const c = ref.current;
    c.setAuthMethod(m);
    c.setError("");
    if (m === "email") c.resetPhone();
  }, []);

  const onChangePhoneNumber = useCallback(() => {
    const c = ref.current;
    c.resetPhone();
    c.setError("");
  }, []);

  return {
    handleEmailSubmit,
    handlePhoneSend,
    handlePhoneVerify,
    onAuthMethodChange,
    onChangePhoneNumber,
  };
}

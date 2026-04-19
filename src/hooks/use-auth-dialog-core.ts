import { useState, useEffect, useCallback } from "react";

export function useAuthDialogCore(
  authDialogOpen: boolean,
  defaultTab: "login" | "signup",
) {
  const [tab, setTab] = useState<"login" | "signup">(defaultTab);
  const [authMethod, setAuthMethod] = useState<"email" | "phone">("email");
  const [phoneStep, setPhoneStep] = useState<"phone" | "otp">("phone");
  const [nationalPhone, setNationalPhone] = useState("");
  const [phoneE164, setPhoneE164] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [emailConfirmation, setEmailConfirmation] = useState(false);

  const resetPhone = useCallback(() => {
    setPhoneStep("phone");
    setNationalPhone("");
    setPhoneE164(null);
    setOtp("");
  }, []);

  const reset = useCallback(() => {
    setName("");
    setEmail("");
    setPassword("");
    setError("");
    setSuccess(false);
    setEmailConfirmation(false);
    setLoading(false);
    setShowPw(false);
    setAuthMethod("email");
    resetPhone();
  }, [resetPhone]);

  useEffect(() => {
    if (!authDialogOpen) return;
    setTab(defaultTab);
    reset();
  }, [authDialogOpen, defaultTab, reset]);

  const switchTab = useCallback(
    (v: "login" | "signup") => {
      reset();
      setTab(v);
    },
    [reset],
  );

  return {
    tab,
    setTab,
    authMethod,
    setAuthMethod,
    phoneStep,
    setPhoneStep,
    nationalPhone,
    setNationalPhone,
    phoneE164,
    setPhoneE164,
    otp,
    setOtp,
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    showPw,
    setShowPw,
    loading,
    setLoading,
    error,
    setError,
    success,
    setSuccess,
    emailConfirmation,
    setEmailConfirmation,
    resetPhone,
    reset,
    switchTab,
  };
}

import { Loader2 } from "lucide-react";
import { digitsOnly } from "@/lib/saudi-phone";

const p = "auth";

type Props = {
  name: string;
  setName: (v: string) => void;
  nationalPhone: string;
  setNationalPhone: (v: string) => void;
  otp: string;
  setOtp: (v: string) => void;
  step: "phone" | "otp";
  phoneE164: string | null;
  loading: boolean;
  error: string;
  inputCls: string;
  isSignup: boolean;
  onSendCode: () => void;
  onVerify: () => void;
  onChangeNumber: () => void;
  t: (key: string) => string;
};

export function AuthPhonePanel({
  name,
  setName,
  nationalPhone,
  setNationalPhone,
  otp,
  setOtp,
  step,
  phoneE164,
  loading,
  error,
  inputCls,
  isSignup,
  onSendCode,
  onVerify,
  onChangeNumber,
  t,
}: Props) {
  const onPhoneInput = (raw: string) => {
    const d = digitsOnly(raw).slice(0, 10);
    setNationalPhone(d);
  };

  const masked = phoneE164
    ? phoneE164.replace(/^(\+\d{3})(\d{2})(\d{3})(\d+)/, "$1 $2***$4")
    : "";

  return (
    <div className="flex flex-col gap-4">
      {step === "phone" ? (
        <>
          {isSignup && (
            <div>
              <label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground mb-2 block">
                {t(`${p}.fullName`)}
              </label>
              <input
                type="text"
                placeholder={t(`${p}.fullNamePh`)}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputCls}
                required={isSignup}
              />
            </div>
          )}
          <div>
            <label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground mb-2 block">
              {t(`${p}.phoneCountryLabel`)}
            </label>
            <select
              disabled
              className={`${inputCls} opacity-90 cursor-not-allowed`}
              aria-label={t(`${p}.phoneCountryLabel`)}
            >
              <option>{t(`${p}.phoneCountrySa`)}</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground mb-2 block">
              {t(`${p}.phoneNumberLabel`)}
            </label>
            <input
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder={t(`${p}.phonePlaceholder`)}
              value={nationalPhone}
              onChange={(e) => onPhoneInput(e.target.value)}
              className={inputCls}
            />
            <p className="text-[10px] text-muted-foreground mt-1.5">{t(`${p}.phoneHint`)}</p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onSendCode}
            className="mt-1 w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3.5 text-[11px] uppercase tracking-[0.18em] font-semibold rounded-sm transition-all duration-300 hover:shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading && <Loader2 size={14} className="animate-spin" />}
            {t(`${p}.sendCode`)}
          </button>
        </>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {t(`${p}.otpSentTo`).replace("{phone}", masked || phoneE164 || "")}
          </p>
          <button
            type="button"
            onClick={onChangeNumber}
            className="text-[11px] uppercase tracking-wider text-accent hover:text-accent/80 self-start"
          >
            {t(`${p}.changeNumber`)}
          </button>
          <div>
            <label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground mb-2 block">
              {t(`${p}.otpLabel`)}
            </label>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder={t(`${p}.otpPlaceholder`)}
              value={otp}
              onChange={(e) => setOtp(digitsOnly(e.target.value).slice(0, 8))}
              className={inputCls}
            />
          </div>
          <button
            type="button"
            disabled={loading || otp.length < 4}
            onClick={onVerify}
            className="mt-1 w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3.5 text-[11px] uppercase tracking-[0.18em] font-semibold rounded-sm transition-all duration-300 hover:shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading && <Loader2 size={14} className="animate-spin" />}
            {t(`${p}.verifyContinue`)}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onSendCode}
            className="text-[11px] uppercase tracking-wider text-muted-foreground hover:text-foreground"
          >
            {t(`${p}.resendCode`)}
          </button>
        </>
      )}

      {error ? (
        <p className="text-xs text-red-500 bg-red-50 border border-red-100 px-3 py-2 rounded-sm">
          {error}
        </p>
      ) : null}
    </div>
  );
}

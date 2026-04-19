import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2 } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { AuthMethodSwitch } from "./features/AuthMethodSwitch";
import { AuthPhonePanel } from "./features/AuthPhonePanel";
import { AuthEmailAuthForm } from "./features/AuthEmailAuthForm";
import { useAuthDialogState } from "@/hooks/use-auth-dialog-state";

const p = "auth";

export function AuthDialog() {
  const { authDialogOpen, closeAuthDialog, defaultTab } = useAuth();
  const s = useAuthDialogState(authDialogOpen, closeAuthDialog, defaultTab);

  if (!authDialogOpen) return null;

  const inputCls = `w-full border border-border bg-background text-foreground text-sm px-4 py-3 rounded-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-accent/60 transition-colors`;
  const isRtl = s.lang === "ar";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center" dir={isRtl ? "rtl" : "ltr"}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={closeAuthDialog}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md bg-background rounded-sm shadow-2xl overflow-hidden z-10 mx-4"
      >
        <div className="px-8 pt-8 pb-6 border-b border-border/60">
          <div className="flex items-center justify-between mb-8">
            <span className="font-serif text-2xl tracking-[0.2em] text-primary">ZHI</span>
            <button type="button" onClick={closeAuthDialog} className="text-muted-foreground hover:text-foreground transition-colors">
              <X size={18} />
            </button>
          </div>
          <div className="flex gap-6">
            {(["login", "signup"] as const).map((tb) => (
              <button
                key={tb}
                type="button"
                onClick={() => s.switchTab(tb)}
                className={`relative pb-2.5 text-[11px] uppercase tracking-[0.18em] font-semibold transition-colors ${
                  s.tab === tb ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tb === "login" ? s.t(`${p}.loginTab`) : s.t(`${p}.signupTab`)}
                <span className={`absolute bottom-0 left-0 h-px transition-all duration-300 ${s.tab === tb ? "w-full bg-accent" : "w-0"}`} />
              </button>
            ))}
          </div>
        </div>

        <div className="px-8 py-7">
          <AnimatePresence mode="wait">
            {s.emailConfirmation ? (
              <motion.div
                key="confirm"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-6 gap-3 text-center px-2"
              >
                <CheckCircle2 size={44} className="text-primary" />
                <p className="font-serif text-xl text-primary">{s.t(`${p}.checkEmailTitle`)}</p>
                <p className="text-sm text-muted-foreground">{s.t(`${p}.checkEmailBody`)}</p>
                <button
                  type="button"
                  onClick={() => {
                    s.closeAuthDialog();
                    s.reset();
                  }}
                  className="mt-2 text-[11px] uppercase tracking-[0.18em] text-accent hover:text-accent/80"
                >
                  {s.t(`${p}.close`)}
                </button>
              </motion.div>
            ) : s.success ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-6 gap-3 text-center"
              >
                <CheckCircle2 size={44} className="text-primary" />
                <p className="font-serif text-xl text-primary">
                  {s.tab === "login" ? s.t(`${p}.welcomeBack`) : s.t(`${p}.welcomeZhi`)}
                </p>
                <p className="text-sm text-muted-foreground">{s.t(`${p}.signedIn`)}</p>
              </motion.div>
            ) : (
              <div key="main">
                <AuthMethodSwitch value={s.authMethod} onChange={s.onAuthMethodChange} t={s.t} />
                <AnimatePresence mode="wait">
                  {s.authMethod === "phone" ? (
                    <motion.div key="phone" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                      <AuthPhonePanel
                        name={s.name}
                        setName={s.setName}
                        nationalPhone={s.nationalPhone}
                        setNationalPhone={s.setNationalPhone}
                        otp={s.otp}
                        setOtp={s.setOtp}
                        step={s.phoneStep}
                        phoneE164={s.phoneE164}
                        loading={s.loading}
                        error={s.error}
                        inputCls={inputCls}
                        isSignup={s.tab === "signup"}
                        onSendCode={s.handlePhoneSend}
                        onVerify={s.handlePhoneVerify}
                        onChangeNumber={s.onChangePhoneNumber}
                        t={s.t}
                      />
                    </motion.div>
                  ) : (
                    <AuthEmailAuthForm
                      key="email"
                      tab={s.tab}
                      name={s.name}
                      setName={s.setName}
                      email={s.email}
                      setEmail={s.setEmail}
                      password={s.password}
                      setPassword={s.setPassword}
                      showPw={s.showPw}
                      setShowPw={s.setShowPw}
                      loading={s.loading}
                      error={s.error}
                      inputCls={inputCls}
                      onSubmit={s.handleEmailSubmit}
                      t={s.t}
                    />
                  )}
                </AnimatePresence>
              </div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

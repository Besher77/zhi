import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2 } from "lucide-react";

const p = "auth";

type Props = {
  tab: "login" | "signup";
  name: string;
  setName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  showPw: boolean;
  setShowPw: (v: boolean) => void;
  loading: boolean;
  error: string;
  inputCls: string;
  onSubmit: (e: React.FormEvent) => void;
  t: (key: string) => string;
};

export function AuthEmailAuthForm({
  tab,
  name,
  setName,
  email,
  setEmail,
  password,
  setPassword,
  showPw,
  setShowPw,
  loading,
  error,
  inputCls,
  onSubmit,
  t,
}: Props) {
  return (
    <motion.form
      initial={{ opacity: 0, x: tab === "login" ? -12 : 12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onSubmit={onSubmit}
      className="flex flex-col gap-4"
    >
      {tab === "signup" && (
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
            required
          />
        </div>
      )}
      <div>
        <label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground mb-2 block">
          {t(`${p}.email`)}
        </label>
        <input
          type="email"
          placeholder={t(`${p}.emailPh`)}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputCls}
          required
        />
      </div>
      <div>
        <label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground mb-2 block">
          {t(`${p}.password`)}
        </label>
        <div className="relative">
          <input
            type={showPw ? "text" : "password"}
            placeholder={t(`${p}.passwordPh`)}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls + " pr-10 rtl:pl-10 rtl:pr-4"}
            required
            minLength={6}
          />
          <button
            type="button"
            onClick={() => setShowPw(!showPw)}
            className="absolute right-3 rtl:left-3 rtl:right-auto top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
      </div>
      {error ? (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs text-red-500 bg-red-50 border border-red-100 px-3 py-2 rounded-sm"
        >
          {error}
        </motion.p>
      ) : null}
      <button
        type="submit"
        disabled={loading}
        className="mt-1 w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3.5 text-[11px] uppercase tracking-[0.18em] font-semibold rounded-sm transition-all duration-300 hover:shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
      >
        {loading && <Loader2 size={14} className="animate-spin" />}
        {tab === "login" ? t(`${p}.signIn`) : t(`${p}.createAccount`)}
      </button>
    </motion.form>
  );
}

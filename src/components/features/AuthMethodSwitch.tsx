type AuthMethod = "email" | "phone";

type Props = {
  value: AuthMethod;
  onChange: (m: AuthMethod) => void;
  t: (key: string) => string;
};

const p = "auth";

export function AuthMethodSwitch({ value, onChange, t }: Props) {
  return (
    <div className="flex rounded-sm border border-border overflow-hidden mb-4">
      {(["email", "phone"] as const).map((m) => (
        <button
          key={m}
          type="button"
          onClick={() => onChange(m)}
          className={`flex-1 py-2.5 text-[11px] uppercase tracking-[0.15em] font-semibold transition-colors ${
            value === m
              ? "bg-primary text-primary-foreground"
              : "bg-background text-muted-foreground hover:text-foreground"
          }`}
        >
          {t(`${p}.method${m === "email" ? "Email" : "Phone"}`)}
        </button>
      ))}
    </div>
  );
}

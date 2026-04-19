import { useLanguage } from "@/contexts/LanguageContext";
import { useAuthDialogCore } from "./use-auth-dialog-core";
import { useAuthDialogActions } from "./use-auth-dialog-actions";

export function useAuthDialogState(
  authDialogOpen: boolean,
  closeAuthDialog: () => void,
  defaultTab: "login" | "signup",
) {
  const { lang, t } = useLanguage();
  const core = useAuthDialogCore(authDialogOpen, defaultTab);
  const actions = useAuthDialogActions(core, closeAuthDialog);

  return {
    lang,
    t,
    closeAuthDialog,
    ...core,
    ...actions,
  };
}

import { invoke, isTauri } from "@tauri-apps/api/core";
import { useEffect } from "react";
import { useSettings } from "../state/settings";

/** Applies the theme setting to <html> (class "dark") and follows the OS
 *  preference live while the setting is "system". Mount once in App. */
export function useApplyTheme() {
  const theme = useSettings((s) => s.theme);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && mq.matches);
      document.documentElement.classList.toggle("dark", dark);
      if (isTauri() && /Android/i.test(navigator.userAgent)) {
        void invoke("set_system_theme", { dark }).catch((error: unknown) => {
          console.error("Could not update Android system theme", error);
        });
      }
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);
}

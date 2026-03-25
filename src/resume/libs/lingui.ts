import { i18n } from "@lingui/core";

export const defaultLocale = "en-US";

export function dynamicActivate(locale: string) {
  i18n.activate(locale);
}

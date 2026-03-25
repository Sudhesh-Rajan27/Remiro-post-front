import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { useEffect } from "react";

import { defaultLocale, dynamicActivate } from "../libs/lingui";

type Props = {
  children: React.ReactNode;
};

export const LocaleProvider = ({ children }: Props) => {
  useEffect(() => {
    dynamicActivate(defaultLocale);
  }, []);

  return <I18nProvider i18n={i18n}>{children}</I18nProvider>;
};

export const changeLanguage = (locale: string) => {
  window.localStorage.setItem("locale", locale);
  window.location.reload();
};

import { TooltipProvider } from "@/resume/vendor/ui";
import { HelmetProvider } from "react-helmet-async";
import { Outlet } from "react-router";

import { helmetContext } from "../constants/helmet";
import { DialogProvider } from "./dialog";
import { LocaleProvider } from "./locale";
import { ThemeProvider } from "./theme";
import { Toaster } from "./toaster";

export const Providers = () => (
  <LocaleProvider>
    <HelmetProvider context={helmetContext}>
      <ThemeProvider>
        <TooltipProvider>
          <DialogProvider>
            <Outlet />

            <Toaster />
          </DialogProvider>
        </TooltipProvider>
      </ThemeProvider>
    </HelmetProvider>
  </LocaleProvider>
);

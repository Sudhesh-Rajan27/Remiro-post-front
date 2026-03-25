import { createBrowserRouter, createRoutesFromElements, Route } from "react-router";

import { ArtboardBuilderPage } from "../pages/artboard/builder";
import { ArtboardRoot } from "../pages/artboard/root";
import { BuilderLayout } from "../pages/builder/layout";
import { BuilderPage } from "../pages/builder/page";
import { Providers } from "../providers";

export const routes = createRoutesFromElements(
  <Route element={<Providers />}>
    <Route path="artboard" element={<ArtboardRoot />}>
      <Route path="builder" element={<ArtboardBuilderPage />} />
    </Route>
    <Route element={<BuilderLayout />}>
      <Route path="/" element={<BuilderPage />} />
    </Route>
  </Route>,
);

export const router = createBrowserRouter(routes);

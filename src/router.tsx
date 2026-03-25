import { GoogleOAuthProvider } from "@react-oauth/google";
import { createBrowserRouter, createRoutesFromElements, Route } from "react-router";
import { Navigate } from "react-router-dom";

import { RemiroLayout, RequireAuth } from "./remiro/App";
import About from "./remiro/pages/About";
import AIAgents from "./remiro/pages/AIAgents";
import CareerIntelligenceEngine from "./remiro/pages/CareerIntelligenceEngine";
import Dashboard from "./remiro/pages/Dashboard";
import Features from "./remiro/pages/Features";
import Home from "./remiro/pages/Home";
import HowItWorks from "./remiro/pages/HowItWorks";
import Launch from "./remiro/pages/Launch";
import LoginSignup from "./remiro/pages/LoginSignup";
import Product from "./remiro/pages/Product";
import Stories from "./remiro/pages/Stories";
import Chat from "./remiro/pages/Chat";

import { Providers as ResumeProviders } from "./resume/providers";
import { ArtboardBuilderPage } from "./resume/pages/artboard/builder";
import { ArtboardRoot } from "./resume/pages/artboard/root";
import { BuilderLayout } from "./resume/pages/builder/layout";
import { BuilderPage } from "./resume/pages/builder/page";

function RemiroProviders() {
  const googleClientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID ??
    "510599666238-4e5ulfqvulkloj0sn001csotveqilie8.apps.googleusercontent.com";

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <RemiroLayout />
    </GoogleOAuthProvider>
  );
}

export const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<RemiroProviders />}>
      <Route path="/" element={<Home />} />
      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="/product" element={<Product />} />
      <Route path="/how-it-works" element={<HowItWorks />} />
      <Route path="/agents" element={<AIAgents />} />
      <Route path="/engine" element={<CareerIntelligenceEngine />} />
      <Route path="/features" element={<Features />} />
      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <Dashboard />
          </RequireAuth>
        }
      />
      <Route path="/stories" element={<Stories />} />
      <Route path="/launch" element={<Launch />} />
      <Route path="/about" element={<About />} />
      <Route path="/register" element={<LoginSignup />} />
      <Route path="/login" element={<Navigate to="/register" replace />} />
      <Route path="/signup" element={<Navigate to="/register" replace />} />
      <Route path="/chat" element={<Chat />} />

      <Route path="/builder" element={<ResumeProviders />}>
        <Route element={<BuilderLayout />}>
          <Route index element={<BuilderPage />} />
        </Route>
        <Route path="artboard" element={<ArtboardRoot />}>
          <Route path="builder" element={<ArtboardBuilderPage />} />
        </Route>
      </Route>

      <Route path="/artboard" element={<ResumeProviders />}>
        <Route element={<ArtboardRoot />}>
          <Route path="builder" element={<ArtboardBuilderPage />} />
        </Route>
      </Route>
    </Route>,
  ),
);


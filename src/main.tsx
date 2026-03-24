import '@vly-ai/integrations';
import { VlyToolbar } from "../vly-toolbar-readonly.tsx";
import { InstrumentationProvider } from "@/instrumentation.tsx";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
import { useEffect, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes, useLocation } from "react-router";
import "./index.css";
import "./types/global.d.ts";

import Landing from "./pages/Landing.tsx";
import AuthPage from "./pages/Auth.tsx";
import NotFound from "./pages/NotFound.tsx";
import EventPage from "./pages/EventPage.tsx";
import SearchPage from "./pages/SearchPage.tsx";
import AuthorPage from "./pages/AuthorPage.tsx";
import DynamicRoute from "./pages/DynamicRoute.tsx";
import ReelsPage from "./pages/ReelsPage.tsx";
import AdminLayout from "./pages/admin/AdminLayout.tsx";
import AdminDashboard from "./pages/admin/AdminDashboard.tsx";
import AdminArticles from "./pages/admin/AdminArticles.tsx";
import AdminStories from "./pages/admin/AdminStories.tsx";
import AdminEvents from "./pages/admin/AdminEvents.tsx";
import AdminComments from "./pages/admin/AdminComments.tsx";
import AdminUsers from "./pages/admin/AdminUsers.tsx";
import AdminSettings from "./pages/admin/AdminSettings.tsx";
import AdminAds from "./pages/admin/AdminAds.tsx";
import AdminObituaries from "./pages/admin/AdminObituaries.tsx";
import AdminChat from "./pages/admin/AdminChat.tsx";
import AdminMedia from "./pages/admin/AdminMedia.tsx";
import WeatherPage from "./pages/WeatherPage";
import TimetablePage from "./pages/TimetablePage";
import RoutePage from "./pages/RoutePage";
import StopPage from "./pages/StopPage";
import ObituariesPage from "./pages/ObituariesPage.tsx";
import ObituaryPage from "./pages/ObituaryPage.tsx";
import AuthorsListPage from "./pages/AuthorsListPage.tsx";
import UpdatesPage from "./pages/UpdatesPage.tsx";
import AdminUpdates from "./pages/admin/AdminUpdates.tsx";
import ProfilePage from "./pages/ProfilePage.tsx";

function RouteLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-pulse text-muted-foreground">Loading...</div>
    </div>
  );
}

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL as string);

function RouteSyncer() {
  const location = useLocation();
  useEffect(() => {
    window.parent.postMessage(
      { type: "iframe-route-change", path: location.pathname },
      "*",
    );
  }, [location.pathname]);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.data?.type === "navigate") {
        if (event.data.direction === "back") window.history.back();
        if (event.data.direction === "forward") window.history.forward();
      }
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return null;
}

function CopyAttribution() {
  const location = useLocation();

  useEffect(() => {
    if (location.pathname.startsWith("/panel")) {
      return;
    }

    function handleCopy(event: ClipboardEvent) {
      const selection = window.getSelection()?.toString().trim();
      const target = event.target instanceof HTMLElement ? event.target : null;

      if (!selection || !event.clipboardData) {
        return;
      }

      if (
        target?.closest("input, textarea, [contenteditable='true'], [contenteditable='']")
      ) {
        return;
      }

      const sourceUrl = window.location.href;
      const attributedText = `${selection}\n\nCzytaj więcej na Love Bydgoszcz - ${sourceUrl}`;

      event.preventDefault();
      event.clipboardData.setData("text/plain", attributedText);
    }

    document.addEventListener("copy", handleCopy);
    return () => document.removeEventListener("copy", handleCopy);
  }, [location.pathname]);

  return null;
}

function ConditionalVlyToolbar() {
  const location = useLocation();

  if (location.pathname.startsWith("/panel")) {
    return null;
  }

  return <VlyToolbar />;
}

createRoot(document.getElementById("root")!).render(
  <>
    <InstrumentationProvider>
      <ConvexAuthProvider client={convex}>
        <BrowserRouter>
          <ConditionalVlyToolbar />
          <RouteSyncer />
          <CopyAttribution />
          <Suspense fallback={<RouteLoading />}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/wydarzenie/:id" element={<EventPage />} />
              <Route path="/szukaj" element={<SearchPage />} />
              <Route path="/rolka" element={<ReelsPage />} />
              <Route path="/rolka/:category" element={<ReelsPage />} />
              <Route path="/pogoda" element={<WeatherPage />} />
              <Route path="/rozklad-jazdy" element={<TimetablePage />} />
              <Route path="/rozklad-jazdy/linia/:routeId" element={<RoutePage />} />
              <Route path="/rozklad-jazdy/przystanek/:stopId" element={<StopPage />} />
              <Route path="/nekrolog" element={<ObituariesPage />} />
              <Route path="/nekrolog/:slug" element={<ObituaryPage />} />
              <Route path="/autor" element={<AuthorsListPage />} />
              <Route path="/autor/:name" element={<AuthorPage />} />
              <Route path="/aktualizacje" element={<UpdatesPage />} />
              <Route path="/profil" element={<ProfilePage />} />
              <Route path="/:slug" element={<DynamicRoute />} />
              <Route path="/panel" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="artykuly" element={<AdminArticles />} />
                <Route path="stories" element={<AdminStories />} />
                <Route path="wydarzenia" element={<AdminEvents />} />
                <Route path="media" element={<AdminMedia />} />
                <Route path="komentarze" element={<AdminComments />} />
                <Route path="uzytkownicy" element={<AdminUsers />} />
                <Route path="reklama" element={<AdminAds />} />
                <Route path="nekrologi" element={<AdminObituaries />} />
                <Route path="aktualizacje" element={<AdminUpdates />} />
                <Route path="chat" element={<AdminChat />} />
                <Route path="ustawienia" element={<AdminSettings />} />
              </Route>
              <Route path="/logowanie" element={<AuthPage redirectAfterAuth="/panel" />} />
              <Route path="/auth" element={<AuthPage redirectAfterAuth="/panel" />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ConvexAuthProvider>
    </InstrumentationProvider>
  </>,
);

import { useParams } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import CategoryPage from "./CategoryPage";
import ArticlePage from "./ArticlePage";
import StaticPage from "./StaticPage";

const categories = [
  "miasto", "rozrywka", "kultura", "biznes", "gastronomia", "medyczna", "bydgoszczczanie",
  "sport", "polityka", "inwestycje", "nasze-dzialania", "nasze_dzialania"
];

export default function DynamicRoute() {
  const { slug } = useParams<{ slug: string }>();

  // Check if this slug belongs to a CMS static page
  const cmsPage = useQuery(api.pages.getBySlug, slug ? { slug } : "skip");

  if (!slug) return null;

  const lowerSlug = slug.toLowerCase();

  if (categories.includes(lowerSlug)) {
    return <CategoryPage />;
  }

  // If CMS page query is still loading, wait
  if (cmsPage === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // If a published CMS page exists for this slug, render it
  if (cmsPage !== null) {
    return <StaticPage />;
  }

  // Otherwise treat as article
  return <ArticlePage />;
}
import { useParams } from "react-router";
import CategoryPage from "./CategoryPage";
import ArticlePage from "./ArticlePage";
import AuthorPage from "./AuthorPage";

const categories = ["miasto", "rozrywka", "kultura", "biznes", "gastronomia"];

export default function DynamicRoute() {
  const { slug } = useParams<{ slug: string }>();

  if (!slug) return null;

  const lowerSlug = slug.toLowerCase();

  if (categories.includes(lowerSlug)) {
    return <CategoryPage />;
  }

  // ID z Convex mają zazwyczaj 32 znaki. Jeśli slug jest wystarczająco długi, traktujemy go jako artykuł.
  const isLikelyArticleId = slug.length >= 32;

  if (isLikelyArticleId) {
    return <ArticlePage />;
  }

  // W przeciwnym razie zakładamy, że to strona autora
  return <AuthorPage />;
}

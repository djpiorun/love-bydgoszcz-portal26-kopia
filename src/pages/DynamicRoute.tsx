import { useParams } from "react-router";
import CategoryPage from "./CategoryPage";
import ArticlePage from "./ArticlePage";
import AuthorPage from "./AuthorPage";

const categories = [
  "miasto", "rozrywka", "kultura", "biznes", "gastronomia", "medyczna", "bydgoszczanie",
  "sport", "polityka", "inwestycje", "nasze-dzialania", "nasze_dzialania"
];

export default function DynamicRoute() {
  const { slug } = useParams<{ slug: string }>();

  if (!slug) return null;

  const lowerSlug = slug.toLowerCase();

  if (categories.includes(lowerSlug)) {
    return <CategoryPage />;
  }

  // Traktujemy jako artykuł — zarówno po ID (≥32 znaków) jak i po slugu
  return <ArticlePage />;
}
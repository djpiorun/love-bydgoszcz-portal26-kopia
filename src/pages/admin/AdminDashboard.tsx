import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { FileText, Image as ImageIcon, Calendar, Users, TrendingUp } from "lucide-react";
import { Link } from "react-router";

export default function AdminDashboard() {
  const articles = useQuery(api.articles.getAll);
  const stories = useQuery(api.stories.getAll);
  const events = useQuery(api.events.getAll);
  
  const stats = [
    { label: "Artykuły", value: articles?.length || 0, icon: FileText, color: "bg-blue-500", link: "/admin/artykuly" },
    { label: "Relacje", value: stories?.length || 0, icon: ImageIcon, color: "bg-pink-500", link: "/admin/stories" },
    { label: "Wydarzenia", value: events?.length || 0, icon: Calendar, color: "bg-orange-500", link: "/admin/wydarzenia" },
    { label: "Użytkownicy", value: 0, icon: Users, color: "bg-green-500", link: "/admin/uzytkownicy" },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900">Pulpit</h1>
        <p className="text-slate-500 mt-1">Witaj w panelu zarządzania portalem Love Bydgoszcz.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <Link key={i} to={stat.link} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4 group">
            <div className={`w-14 h-14 rounded-xl ${stat.color} text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
              <stat.icon className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500">{stat.label}</p>
              <p className="text-2xl font-black text-slate-900">{stat.value}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Ostatnie artykuły
          </h2>
          <div className="space-y-4">
            {!articles ? (
              <div className="animate-pulse space-y-4">
                {[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-slate-100 rounded-xl" />)}
              </div>
            ) : articles.slice(0, 5).map(article => (
              <div key={article._id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-100">
                <div>
                  <p className="font-semibold text-sm line-clamp-1">{article.title}</p>
                  <p className="text-xs text-slate-500">{new Date(article.publishedAt).toLocaleDateString()}</p>
                </div>
                <Link to={`/admin/artykuly`} className="text-xs font-bold text-primary hover:underline">Edytuj</Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

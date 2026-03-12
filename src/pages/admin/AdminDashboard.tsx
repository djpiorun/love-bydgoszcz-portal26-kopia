import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { FileText, Image as ImageIcon, Calendar, Users, TrendingUp, MessageSquare, BookOpen } from "lucide-react";
import { Link } from "react-router";

export default function AdminDashboard() {
  const articles = useQuery(api.articles.getAll);
  const stories = useQuery(api.stories.getAll);
  const events = useQuery(api.events.getAll);
  const comments = useQuery(api.comments.getAll);
  const obituaries = useQuery(api.obituaries.getAdminObituaries);
  
  const stats = [
    { label: "Artykuły", value: articles?.length || 0, icon: FileText, color: "bg-blue-500", link: "/panel/artykuly" },
    { label: "Relacje", value: stories?.length || 0, icon: ImageIcon, color: "bg-pink-500", link: "/panel/stories" },
    { label: "Wydarzenia", value: events?.length || 0, icon: Calendar, color: "bg-orange-500", link: "/panel/wydarzenia" },
    { label: "Komentarze", value: comments?.length || 0, icon: MessageSquare, color: "bg-green-500", link: "/panel/komentarze" },
    { label: "Nekrologi", value: obituaries?.length || 0, icon: BookOpen, color: "bg-purple-500", link: "/panel/nekrologi" },
  ];

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900">Pulpit</h1>
        <p className="text-slate-500 mt-1">Witaj w panelu zarządzania portalem Love Bydgoszcz.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6 mb-8">
        {stats.map((stat, i) => (
          <Link key={i} to={stat.link} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all hover:-translate-y-1 flex items-center gap-4 group">
            <div className={`w-14 h-14 rounded-2xl ${stat.color} text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-inner`}>
              <stat.icon className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500">{stat.label}</p>
              <p className="text-2xl font-black text-slate-900">{stat.value}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Ostatnie artykuły
            </h2>
            <Link to="/panel/artykuly" className="text-sm font-semibold text-primary hover:underline">Zobacz wszystkie</Link>
          </div>
          <div className="space-y-4">
            {!articles ? (
              <div className="animate-pulse space-y-4">
                {[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-slate-100 rounded-2xl" />)}
              </div>
            ) : articles.slice(0, 5).map(article => (
              <div key={article._id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-2xl transition-colors border border-transparent hover:border-slate-100 group">
                <div>
                  <p className="font-semibold text-sm line-clamp-1 text-slate-900 group-hover:text-primary transition-colors">{article.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{new Date(article.publishedAt).toLocaleDateString()}</p>
                </div>
                <Link to="/panel/artykuly" className="text-xs font-bold text-slate-400 hover:text-primary bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm">Edytuj</Link>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-green-500" />
              Najnowsze komentarze
            </h2>
            <Link to="/panel/komentarze" className="text-sm font-semibold text-primary hover:underline">Zarządzaj</Link>
          </div>
          <div className="space-y-4">
            {!comments ? (
              <div className="animate-pulse space-y-4">
                {[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-slate-100 rounded-2xl" />)}
              </div>
            ) : comments.slice(0, 5).map(comment => (
              <div key={comment._id} className="flex flex-col p-3 hover:bg-slate-50 rounded-2xl transition-colors border border-transparent hover:border-slate-100">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-bold text-sm text-slate-900">{comment.authorName}</p>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    (!comment.status || comment.status === 'approved') ? 'bg-green-100 text-green-700' :
                    comment.status === 'rejected' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {(!comment.status || comment.status === 'approved') ? 'Zatwierdzony' : comment.status === 'rejected' ? 'Odrzucony' : 'Oczekujący'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2">{comment.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
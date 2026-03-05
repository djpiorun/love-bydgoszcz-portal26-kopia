import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Heart, Send, MessageCircle } from "lucide-react";

interface CommentsProps {
  targetId: string;
  targetType: string;
}

function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "przed chwilą";
  if (minutes < 60) return `${minutes} min temu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} godz. temu`;
  const days = Math.floor(hours / 24);
  return `${days} dni temu`;
}

export default function Comments({ targetId, targetType }: CommentsProps) {
  const comments = useQuery(api.comments.list, { targetId, targetType });
  const createComment = useMutation(api.comments.create);
  const likeComment = useMutation(api.comments.like);
  
  const [content, setContent] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    
    setIsSubmitting(true);
    try {
      await createComment({
        targetId,
        targetType,
        authorName: authorName.trim() || "Anonim",
        content: content.trim(),
      });
      setContent("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
        {comments === undefined ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        ) : comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-3 opacity-50">
            <MessageCircle className="w-12 h-12 text-slate-400" />
            <p className="text-slate-500 font-medium">Brak komentarzy.<br/>Bądź pierwszą osobą, która skomentuje!</p>
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="flex gap-3 group">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 border border-slate-200 flex-shrink-0 flex items-center justify-center text-slate-600 text-sm font-bold shadow-sm">
                {comment.authorName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="bg-slate-50 rounded-2xl rounded-tl-none p-3 border border-slate-100 shadow-sm">
                  <div className="flex items-baseline justify-between gap-2 mb-1">
                    <span className="font-bold text-sm text-slate-800">{comment.authorName}</span>
                    <span className="text-[10px] text-slate-400 font-medium">{timeAgo(comment.createdAt)}</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed break-words">
                    {comment.content}
                  </p>
                </div>
                <div className="flex items-center gap-4 mt-1.5 ml-2">
                  <button className="text-[11px] font-bold text-slate-400 hover:text-slate-600 transition-colors">Odpowiedz</button>
                  <button 
                    onClick={() => likeComment({ id: comment._id })}
                    className="flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <Heart className={`w-3.5 h-3.5 ${comment.likes > 0 ? 'fill-red-500 text-red-500' : ''}`} /> 
                    {comment.likes > 0 && <span className={comment.likes > 0 ? 'text-red-500' : ''}>{comment.likes}</span>}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-slate-100 bg-white shadow-[0_-10px_30px_rgba(0,0,0,0.02)]">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 max-w-3xl mx-auto">
          <input 
            type="text" 
            placeholder="Twój podpis (opcjonalnie)" 
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="bg-slate-50 text-base md:text-sm px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 w-full md:w-1/2 transition-all font-medium text-slate-700 placeholder:text-slate-400"
          />
          <div className="flex items-center gap-2 bg-slate-50 rounded-full border border-slate-200 p-1.5 pl-5 shadow-inner focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary/30 focus-within:bg-white transition-all">
            <input 
              type="text" 
              placeholder="Dodaj komentarz..." 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="flex-1 bg-transparent text-base md:text-sm focus:outline-none text-slate-800 placeholder:text-slate-400 font-medium"
            />
            <button 
              type="submit"
              disabled={isSubmitting || !content.trim()}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${content.trim() ? 'bg-primary text-white shadow-md hover:scale-105 active:scale-95' : 'bg-slate-200 text-slate-400'}`}
            >
              <Send className="w-4 h-4 ml-0.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

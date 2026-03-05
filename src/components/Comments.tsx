import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Heart, Send } from "lucide-react";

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
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {comments === undefined ? (
          <div className="flex justify-center py-4">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : comments.length === 0 ? (
          <p className="text-center text-muted-foreground text-sm py-4">Brak komentarzy. Bądź pierwszy!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/80 to-primary flex-shrink-0 flex items-center justify-center text-white text-xs font-bold">
                {comment.authorName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-semibold text-sm text-foreground">{comment.authorName}</span>
                  <span className="text-xs text-muted-foreground">{timeAgo(comment.createdAt)}</span>
                </div>
                <p className="text-sm text-foreground/90 mt-0.5 break-words">
                  {comment.content}
                </p>
                <div className="flex items-center gap-4 mt-1">
                  <button className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors">Odpowiedz</button>
                  <button 
                    onClick={() => likeComment({ id: comment._id })}
                    className="flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-red-500 transition-colors"
                  >
                    <Heart className="w-3 h-3" /> {comment.likes > 0 && comment.likes}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-border bg-background/50 backdrop-blur-sm">
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <input 
            type="text" 
            placeholder="Twój podpis (opcjonalnie)" 
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="bg-muted text-xs px-3 py-1.5 rounded-md border border-border focus:outline-none focus:ring-1 focus:ring-primary/50 w-1/2"
          />
          <div className="flex items-center gap-2 bg-background rounded-full border border-border p-1 pl-4 shadow-sm focus-within:ring-1 focus-within:ring-primary/50 transition-all">
            <input 
              type="text" 
              placeholder="Dodaj komentarz..." 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="flex-1 bg-transparent text-sm focus:outline-none text-foreground"
            />
            <button 
              type="submit"
              disabled={isSubmitting || !content.trim()}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${content.trim() ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}
            >
              <Send className="w-4 h-4 ml-0.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

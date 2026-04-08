import React, { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence, Reorder, useDragControls } from "framer-motion";
import type { ArticleContentBlock, ArticleContentBlockType } from "@/components/admin/article-editor/types/articleEditorTypes";
import { createBlock } from "@/components/admin/article-editor/types/articleEditorTypes";
import BlockSettingsPanel from "@/components/admin/article-editor/blocks/BlockSettingsPanel";
import { CONTENT_BLOCKS, CONTENT_BLOCK_GROUPS } from "@/components/admin/article-editor/config/contentBlocks";
import { createPortal } from "react-dom";
import {
  Plus, Trash2, Copy, GripVertical, Settings, Eye, EyeOff,
  ChevronUp, ChevronDown, Search, Clock3, Sparkles, X,
  Image as ImageIcon, Video, Music, MapPin, Share2, BookOpen,
  ArrowRight, CheckCircle, XSquare, AlertTriangle, Info, Quote,
  Star, Code2, Radio, Clock, User, Mail, BarChart3, CheckSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import UnderlineExtension from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import { TextStyle } from "@tiptap/extension-text-style";
import FontFamily from "@tiptap/extension-font-family";
import Color from "@tiptap/extension-color";
import { Extension } from "@tiptap/core";
import {
  Bold, Italic, Underline, Strikethrough, AlignLeft, AlignCenter,
  AlignRight, List, ListOrdered, Link2, Highlighter, Palette,
} from "lucide-react";

// ─── FontSize extension ───────────────────────────────────────────────────────
const FontSize = Extension.create({
  name: "fontSize",
  addGlobalAttributes() {
    return [{
      types: ["textStyle"],
      attributes: {
        fontSize: {
          default: null,
          parseHTML: (el) => el.style.fontSize || null,
          renderHTML: (attrs) => attrs.fontSize ? { style: `font-size: ${attrs.fontSize}` } : {},
        },
      },
    }];
  },
});

// ─── Inline Tiptap for paragraph blocks ──────────────────────────────────────
function InlineTiptap({ value, onChange, placeholder = "Zacznij pisać..." }: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}) {
  const [toolbarVisible, setToolbarVisible] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      LinkExtension.configure({ openOnClick: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      UnderlineExtension,
      Highlight.configure({ multicolor: false }),
      TextStyle,
      FontFamily.configure({ types: ["textStyle"] }),
      FontSize,
      Color.configure({ types: ["textStyle"] }),
    ],
    content: value,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    onFocus: () => setToolbarVisible(true),
    onBlur: () => setTimeout(() => setToolbarVisible(false), 200),
    editorProps: {
      attributes: {
        class: "outline-none min-h-[1.5em] text-foreground leading-relaxed text-[15px]",
      },
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [value, editor]);

  if (!editor) return null;

  return (
    <div className="relative">
      <AnimatePresence>
        {toolbarVisible && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className="absolute -top-10 left-0 z-20 flex items-center gap-0.5 rounded-xl border border-border bg-background px-1.5 py-1 shadow-lg"
            onMouseDown={(e) => e.preventDefault()}
          >
            <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")} title="Pogrubienie"><Bold className="h-3.5 w-3.5" /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")} title="Kursywa"><Italic className="h-3.5 w-3.5" /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} title="Podkreślenie"><Underline className="h-3.5 w-3.5" /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")} title="Przekreślenie"><Strikethrough className="h-3.5 w-3.5" /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleHighlight().run()} active={editor.isActive("highlight")} title="Wyróżnienie"><Highlighter className="h-3.5 w-3.5" /></ToolBtn>
            <div className="mx-0.5 h-4 w-px bg-border" />
            <ToolBtn onClick={() => editor.chain().focus().setTextAlign("left").run()} active={editor.isActive({ textAlign: "left" })} title="Do lewej"><AlignLeft className="h-3.5 w-3.5" /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().setTextAlign("center").run()} active={editor.isActive({ textAlign: "center" })} title="Wyśrodkuj"><AlignCenter className="h-3.5 w-3.5" /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().setTextAlign("right").run()} active={editor.isActive({ textAlign: "right" })} title="Do prawej"><AlignRight className="h-3.5 w-3.5" /></ToolBtn>
            <div className="mx-0.5 h-4 w-px bg-border" />
            <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")} title="Lista"><List className="h-3.5 w-3.5" /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")} title="Lista numerowana"><ListOrdered className="h-3.5 w-3.5" /></ToolBtn>
            <div className="mx-0.5 h-4 w-px bg-border" />
            <ToolBtn onClick={() => {
              const url = window.prompt("URL linku:");
              if (url) editor.chain().focus().setLink({ href: url }).run();
              else editor.chain().focus().unsetLink().run();
            }} active={editor.isActive("link")} title="Link"><Link2 className="h-3.5 w-3.5" /></ToolBtn>
          </motion.div>
        )}
      </AnimatePresence>
      <EditorContent editor={editor} />
    </div>
  );
}

function ToolBtn({ onClick, active, title, children }: { onClick: () => void; active?: boolean; title: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      className={`rounded-md p-1.5 transition-colors ${active ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
    >
      {children}
    </button>
  );
}

// ─── Inline block editors ─────────────────────────────────────────────────────
function InlineBlockEditor({ block, onChange }: { block: ArticleContentBlock; onChange: (b: ArticleContentBlock) => void }) {
  const patch = (data: Partial<typeof block.data>) => onChange({ ...block, data: { ...block.data, ...data } } as ArticleContentBlock);

  switch (block.type) {
    case "paragraph":
      return (
        <div className="article-content prose prose-sm max-w-none">
          <InlineTiptap
            value={block.data.html}
            onChange={(html) => patch({ html })}
            placeholder="Zacznij pisać..."
          />
        </div>
      );

    case "heading": {
      const sizeClass = block.data.level === 2 ? "text-2xl font-bold" : block.data.level === 3 ? "text-xl font-semibold" : "text-lg font-semibold";
      return (
        <div className="flex items-center gap-2">
          <select
            value={block.data.level}
            onChange={(e) => patch({ level: Number(e.target.value) as 2 | 3 | 4 })}
            className="shrink-0 rounded-lg border border-border bg-muted/30 px-2 py-1 text-xs font-semibold text-muted-foreground focus:outline-none"
          >
            <option value={2}>H2</option>
            <option value={3}>H3</option>
            <option value={4}>H4</option>
          </select>
          <input
            value={block.data.text}
            onChange={(e) => patch({ text: e.target.value })}
            placeholder={`Nagłówek H${block.data.level}...`}
            className={`w-full bg-transparent outline-none placeholder:text-muted-foreground/50 ${sizeClass} text-foreground`}
          />
        </div>
      );
    }

    case "lead":
      return (
        <div className="border-l-4 border-primary pl-4">
          <textarea
            value={block.data.text}
            onChange={(e) => patch({ text: e.target.value })}
            placeholder="Lead artykułu — pierwsze zdanie, które przyciąga uwagę..."
            rows={2}
            className="w-full resize-none bg-transparent text-xl font-medium leading-relaxed text-foreground/90 outline-none placeholder:text-muted-foreground/50"
          />
        </div>
      );

    case "quote":
      return (
        <blockquote className="border-l-4 border-primary/60 pl-5 py-1 space-y-2">
          <textarea
            value={block.data.text}
            onChange={(e) => patch({ text: e.target.value })}
            placeholder="Treść cytatu..."
            rows={2}
            className="w-full resize-none bg-transparent text-lg italic text-foreground/90 leading-relaxed outline-none placeholder:text-muted-foreground/50"
          />
          <input
            value={block.data.author ?? ""}
            onChange={(e) => patch({ author: e.target.value })}
            placeholder="Autor cytatu..."
            className="w-full bg-transparent text-sm text-muted-foreground outline-none placeholder:text-muted-foreground/40"
          />
        </blockquote>
      );

    case "pullquote":
      return (
        <div className="rounded-2xl bg-primary/5 border border-primary/20 p-6 text-center space-y-2">
          <Quote className="h-8 w-8 text-primary/40 mx-auto" />
          <textarea
            value={block.data.text}
            onChange={(e) => patch({ text: e.target.value })}
            placeholder="Pull quote — wyróżniony cytat..."
            rows={2}
            className="w-full resize-none bg-transparent text-2xl font-semibold leading-snug text-foreground text-center outline-none placeholder:text-muted-foreground/50"
          />
          <input
            value={block.data.author ?? ""}
            onChange={(e) => patch({ author: e.target.value })}
            placeholder="Autor..."
            className="w-full bg-transparent text-sm text-muted-foreground text-center outline-none placeholder:text-muted-foreground/40"
          />
        </div>
      );

    case "image":
      return (
        <figure className="space-y-2">
          {block.data.src ? (
            <img src={block.data.src} alt={block.data.alt || ""} className="w-full rounded-xl object-cover" style={{ aspectRatio: "16/9" }} />
          ) : (
            <div className="flex h-48 w-full items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30">
              <div className="text-center">
                <ImageIcon className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">Wklej URL zdjęcia poniżej</p>
              </div>
            </div>
          )}
          <input
            value={block.data.src}
            onChange={(e) => patch({ src: e.target.value })}
            placeholder="URL zdjęcia (https://...)..."
            className="w-full rounded-lg border border-border bg-muted/20 px-3 py-1.5 text-xs text-foreground outline-none placeholder:text-muted-foreground/50 focus:border-primary/50"
          />
          <div className="flex gap-2">
            <input
              value={block.data.alt ?? ""}
              onChange={(e) => patch({ alt: e.target.value })}
              placeholder="Tekst alternatywny (SEO)..."
              className="flex-1 rounded-lg border border-border bg-muted/20 px-3 py-1.5 text-xs text-foreground outline-none placeholder:text-muted-foreground/50 focus:border-primary/50"
            />
            <input
              value={block.data.credit ?? ""}
              onChange={(e) => patch({ credit: e.target.value })}
              placeholder="Autor zdjęcia..."
              className="flex-1 rounded-lg border border-border bg-muted/20 px-3 py-1.5 text-xs text-foreground outline-none placeholder:text-muted-foreground/50 focus:border-primary/50"
            />
          </div>
          <input
            value={block.data.caption ?? ""}
            onChange={(e) => patch({ caption: e.target.value })}
            placeholder="Podpis zdjęcia..."
            className="w-full rounded-lg border border-border bg-muted/20 px-3 py-1.5 text-xs text-foreground outline-none placeholder:text-muted-foreground/50 focus:border-primary/50"
          />
        </figure>
      );

    case "info_box": {
      const variantStyles: Record<string, string> = {
        info: "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30",
        tip: "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30",
        warning: "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30",
        success: "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30",
      };
      const variant = block.data.variant ?? "info";
      return (
        <div className={`rounded-xl border p-4 space-y-2 ${variantStyles[variant]}`}>
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-muted-foreground shrink-0" />
            <select
              value={variant}
              onChange={(e) => patch({ variant: e.target.value as "info" | "tip" | "warning" | "success" })}
              className="rounded-lg border border-border bg-background/80 px-2 py-0.5 text-xs font-semibold focus:outline-none"
            >
              <option value="info">Info</option>
              <option value="tip">Wskazówka</option>
              <option value="warning">Ostrzeżenie</option>
              <option value="success">Sukces</option>
            </select>
          </div>
          <input
            value={block.data.title ?? ""}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="Tytuł (opcjonalnie)..."
            className="w-full bg-transparent text-sm font-semibold text-foreground outline-none placeholder:text-muted-foreground/50"
          />
          <textarea
            value={block.data.content}
            onChange={(e) => patch({ content: e.target.value })}
            placeholder="Treść ramki informacyjnej..."
            rows={2}
            className="w-full resize-none bg-transparent text-sm leading-relaxed text-foreground/80 outline-none placeholder:text-muted-foreground/50"
          />
        </div>
      );
    }

    case "alert": {
      const alertStyles: Record<string, string> = {
        warning: "border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/30",
        danger: "border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-950/30",
        info: "border-blue-300 bg-blue-50 dark:border-blue-700 dark:bg-blue-950/30",
      };
      const variant = block.data.variant ?? "warning";
      return (
        <div className={`rounded-xl border-2 p-4 space-y-2 ${alertStyles[variant]}`}>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-muted-foreground shrink-0" />
            <select
              value={variant}
              onChange={(e) => patch({ variant: e.target.value as "warning" | "danger" | "info" })}
              className="rounded-lg border border-border bg-background/80 px-2 py-0.5 text-xs font-semibold focus:outline-none"
            >
              <option value="warning">Ostrzeżenie</option>
              <option value="danger">Niebezpieczeństwo</option>
              <option value="info">Info</option>
            </select>
          </div>
          <input
            value={block.data.title ?? ""}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="Tytuł alertu..."
            className="w-full bg-transparent text-sm font-bold text-foreground outline-none placeholder:text-muted-foreground/50"
          />
          <textarea
            value={block.data.content}
            onChange={(e) => patch({ content: e.target.value })}
            placeholder="Treść alertu..."
            rows={2}
            className="w-full resize-none bg-transparent text-sm leading-relaxed text-foreground/80 outline-none placeholder:text-muted-foreground/50"
          />
        </div>
      );
    }

    case "key_points":
      return (
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-2">
          <input
            value={block.data.title ?? ""}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="Tytuł sekcji (opcjonalnie)..."
            className="w-full bg-transparent text-xs font-bold uppercase tracking-wide text-primary outline-none placeholder:text-primary/40"
          />
          <div className="space-y-1.5">
            {block.data.points.map((point, i) => (
              <div key={i} className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 shrink-0 text-primary" />
                <input
                  value={point}
                  onChange={(e) => {
                    const pts = [...block.data.points];
                    pts[i] = e.target.value;
                    patch({ points: pts });
                  }}
                  placeholder={`Punkt ${i + 1}...`}
                  className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/50"
                />
                <button type="button" onClick={() => patch({ points: block.data.points.filter((_, j) => j !== i) })} className="text-muted-foreground hover:text-destructive">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => patch({ points: [...block.data.points, ""] })}
            className="flex items-center gap-1.5 text-xs text-primary hover:underline"
          >
            <Plus className="h-3.5 w-3.5" /> Dodaj punkt
          </button>
        </div>
      );

    case "faq":
      return (
        <div className="space-y-2">
          <input
            value={block.data.title ?? ""}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="Tytuł FAQ (opcjonalnie)..."
            className="w-full bg-transparent text-xs font-bold uppercase tracking-wide text-muted-foreground outline-none placeholder:text-muted-foreground/40"
          />
          {block.data.items.map((item, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-3 space-y-1.5">
              <div className="flex items-start gap-2">
                <span className="mt-1 text-xs font-bold text-primary shrink-0">Q</span>
                <input
                  value={item.question}
                  onChange={(e) => {
                    const items = [...block.data.items];
                    items[i] = { ...items[i], question: e.target.value };
                    patch({ items });
                  }}
                  placeholder="Pytanie..."
                  className="flex-1 bg-transparent text-sm font-semibold text-foreground outline-none placeholder:text-muted-foreground/50"
                />
                <button type="button" onClick={() => patch({ items: block.data.items.filter((_, j) => j !== i) })} className="text-muted-foreground hover:text-destructive">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex items-start gap-2 pl-4">
                <span className="mt-1 text-xs font-bold text-muted-foreground shrink-0">A</span>
                <textarea
                  value={item.answer}
                  onChange={(e) => {
                    const items = [...block.data.items];
                    items[i] = { ...items[i], answer: e.target.value };
                    patch({ items });
                  }}
                  placeholder="Odpowiedź..."
                  rows={2}
                  className="flex-1 resize-none bg-transparent text-sm text-muted-foreground leading-relaxed outline-none placeholder:text-muted-foreground/40"
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => patch({ items: [...block.data.items, { question: "", answer: "" }] })}
            className="flex items-center gap-1.5 text-xs text-primary hover:underline"
          >
            <Plus className="h-3.5 w-3.5" /> Dodaj pytanie
          </button>
        </div>
      );

    case "pros_cons":
      return (
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-800 dark:bg-emerald-950/30 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">Plusy</p>
            {block.data.pros.map((pro, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <CheckCircle className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <input
                  value={pro}
                  onChange={(e) => { const p = [...block.data.pros]; p[i] = e.target.value; patch({ pros: p }); }}
                  placeholder={`Plus ${i + 1}...`}
                  className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/50"
                />
                <button type="button" onClick={() => patch({ pros: block.data.pros.filter((_, j) => j !== i) })} className="text-muted-foreground hover:text-destructive"><X className="h-3 w-3" /></button>
              </div>
            ))}
            <button type="button" onClick={() => patch({ pros: [...block.data.pros, ""] })} className="flex items-center gap-1 text-xs text-emerald-700 hover:underline"><Plus className="h-3 w-3" /> Dodaj</button>
          </div>
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-950/30 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wide text-red-700 dark:text-red-400">Minusy</p>
            {block.data.cons.map((con, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <XSquare className="h-3.5 w-3.5 shrink-0 text-red-600" />
                <input
                  value={con}
                  onChange={(e) => { const c = [...block.data.cons]; c[i] = e.target.value; patch({ cons: c }); }}
                  placeholder={`Minus ${i + 1}...`}
                  className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/50"
                />
                <button type="button" onClick={() => patch({ cons: block.data.cons.filter((_, j) => j !== i) })} className="text-muted-foreground hover:text-destructive"><X className="h-3 w-3" /></button>
              </div>
            ))}
            <button type="button" onClick={() => patch({ cons: [...block.data.cons, ""] })} className="flex items-center gap-1 text-xs text-red-700 hover:underline"><Plus className="h-3 w-3" /> Dodaj</button>
          </div>
        </div>
      );

    case "timeline":
      return (
        <div className="space-y-2">
          <input
            value={block.data.title ?? ""}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="Tytuł osi czasu..."
            className="w-full bg-transparent text-sm font-bold text-foreground outline-none placeholder:text-muted-foreground/50"
          />
          <div className="relative space-y-3 pl-6">
            <div className="absolute left-2 top-0 h-full w-px bg-border" />
            {block.data.items.map((item, i) => (
              <div key={i} className="relative">
                <div className="absolute -left-4 top-2 h-3 w-3 rounded-full border-2 border-primary bg-background" />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <input
                      value={item.date}
                      onChange={(e) => { const items = [...block.data.items]; items[i] = { ...items[i], date: e.target.value }; patch({ items }); }}
                      placeholder="Data..."
                      className="w-24 bg-transparent text-xs font-semibold text-primary outline-none placeholder:text-primary/40"
                    />
                    <button type="button" onClick={() => patch({ items: block.data.items.filter((_, j) => j !== i) })} className="ml-auto text-muted-foreground hover:text-destructive"><X className="h-3.5 w-3.5" /></button>
                  </div>
                  <input
                    value={item.title}
                    onChange={(e) => { const items = [...block.data.items]; items[i] = { ...items[i], title: e.target.value }; patch({ items }); }}
                    placeholder="Tytuł zdarzenia..."
                    className="w-full bg-transparent text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground/50"
                  />
                  <input
                    value={item.description ?? ""}
                    onChange={(e) => { const items = [...block.data.items]; items[i] = { ...items[i], description: e.target.value }; patch({ items }); }}
                    placeholder="Opis (opcjonalnie)..."
                    className="w-full bg-transparent text-xs text-muted-foreground outline-none placeholder:text-muted-foreground/40"
                  />
                </div>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => patch({ items: [...block.data.items, { date: "", title: "" }] })} className="flex items-center gap-1.5 text-xs text-primary hover:underline pl-6">
            <Plus className="h-3.5 w-3.5" /> Dodaj zdarzenie
          </button>
        </div>
      );

    case "cta":
      return (
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 text-center space-y-2">
          <input
            value={block.data.title}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="Tytuł CTA..."
            className="w-full bg-transparent text-center text-lg font-bold text-foreground outline-none placeholder:text-muted-foreground/50"
          />
          <input
            value={block.data.description ?? ""}
            onChange={(e) => patch({ description: e.target.value })}
            placeholder="Opis (opcjonalnie)..."
            className="w-full bg-transparent text-center text-sm text-muted-foreground outline-none placeholder:text-muted-foreground/40"
          />
          <div className="flex items-center justify-center gap-2 pt-2">
            <input
              value={block.data.buttonLabel}
              onChange={(e) => patch({ buttonLabel: e.target.value })}
              placeholder="Tekst przycisku..."
              className="rounded-xl bg-primary px-4 py-2 text-center text-sm font-semibold text-primary-foreground outline-none placeholder:text-primary-foreground/60 w-40"
            />
          </div>
          <input
            value={block.data.buttonUrl}
            onChange={(e) => patch({ buttonUrl: e.target.value })}
            placeholder="URL przycisku (https://...)..."
            className="w-full bg-transparent text-center text-xs text-muted-foreground outline-none placeholder:text-muted-foreground/40"
          />
        </div>
      );

    case "embed_video":
      return (
        <div className="space-y-2">
          {block.data.url ? (
            <div className="aspect-video overflow-hidden rounded-xl border border-border">
              <iframe
                src={block.data.url.replace("watch?v=", "embed/").replace("youtu.be/", "youtube.com/embed/")}
                className="h-full w-full"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="flex h-40 items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/20">
              <div className="text-center">
                <Video className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">Wklej URL wideo poniżej</p>
              </div>
            </div>
          )}
          <input
            value={block.data.url}
            onChange={(e) => patch({ url: e.target.value })}
            placeholder="URL wideo (YouTube, Vimeo...)..."
            className="w-full rounded-lg border border-border bg-muted/20 px-3 py-1.5 text-xs text-foreground outline-none placeholder:text-muted-foreground/50 focus:border-primary/50"
          />
        </div>
      );

    case "code":
      return (
        <div className="overflow-hidden rounded-xl border border-border">
          <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-4 py-2">
            <Code2 className="h-4 w-4 text-muted-foreground" />
            <input
              value={block.data.language ?? ""}
              onChange={(e) => patch({ language: e.target.value })}
              placeholder="język (js, python, html...)"
              className="bg-transparent text-xs font-medium text-muted-foreground outline-none placeholder:text-muted-foreground/40 w-32"
            />
          </div>
          <textarea
            value={block.data.code}
            onChange={(e) => patch({ code: e.target.value })}
            placeholder="// Wklej kod..."
            rows={6}
            className="w-full resize-none bg-muted/20 p-4 font-mono text-xs leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/50"
          />
        </div>
      );

    case "separator":
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-3 py-2">
            {["line", "dots", "stars"].map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => patch({ style: style as "line" | "dots" | "stars" })}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${block.data.style === style ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:bg-muted"}`}
              >
                {style === "line" ? "Linia" : style === "dots" ? "Kropki" : "Gwiazdki"}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-center py-2">
            {block.data.style === "dots" ? (
              <div className="flex gap-2">{[0,1,2].map(i => <div key={i} className="h-1.5 w-1.5 rounded-full bg-border" />)}</div>
            ) : block.data.style === "stars" ? (
              <div className="flex gap-3 text-muted-foreground/40">{[0,1,2].map(i => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
            ) : (
              <div className="h-px w-full bg-border" />
            )}
          </div>
        </div>
      );

    case "expertquote":
      return (
        <div className="flex gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10">
            {block.data.imageUrl ? (
              <img src={block.data.imageUrl} alt={block.data.name} className="h-14 w-14 rounded-full object-cover" />
            ) : (
              <User className="h-6 w-6 text-primary" />
            )}
          </div>
          <div className="flex-1 space-y-1.5">
            <textarea
              value={block.data.text}
              onChange={(e) => patch({ text: e.target.value })}
              placeholder="Treść cytatu eksperta..."
              rows={2}
              className="w-full resize-none bg-transparent text-base italic leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/50"
            />
            <input
              value={block.data.name}
              onChange={(e) => patch({ name: e.target.value })}
              placeholder="Imię i nazwisko..."
              className="w-full bg-transparent text-sm font-semibold text-foreground outline-none placeholder:text-muted-foreground/50"
            />
            <input
              value={block.data.role ?? ""}
              onChange={(e) => patch({ role: e.target.value })}
              placeholder="Stanowisko / rola..."
              className="w-full bg-transparent text-xs text-muted-foreground outline-none placeholder:text-muted-foreground/40"
            />
            <input
              value={block.data.imageUrl ?? ""}
              onChange={(e) => patch({ imageUrl: e.target.value })}
              placeholder="URL zdjęcia (opcjonalnie)..."
              className="w-full bg-transparent text-xs text-muted-foreground outline-none placeholder:text-muted-foreground/40"
            />
          </div>
        </div>
      );

    case "stats_grid":
      return (
        <div className="space-y-2">
          <input
            value={block.data.title ?? ""}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="Tytuł sekcji statystyk..."
            className="w-full bg-transparent text-sm font-bold text-foreground outline-none placeholder:text-muted-foreground/50"
          />
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
            {block.data.stats.map((stat, i) => (
              <div key={i} className="rounded-xl border border-border bg-card p-3 text-center space-y-1">
                <input
                  value={stat.value}
                  onChange={(e) => { const s = [...block.data.stats]; s[i] = { ...s[i], value: e.target.value }; patch({ stats: s }); }}
                  placeholder="Wartość..."
                  className="w-full bg-transparent text-center text-2xl font-bold text-primary outline-none placeholder:text-primary/30"
                />
                <input
                  value={stat.label}
                  onChange={(e) => { const s = [...block.data.stats]; s[i] = { ...s[i], label: e.target.value }; patch({ stats: s }); }}
                  placeholder="Etykieta..."
                  className="w-full bg-transparent text-center text-xs font-medium text-muted-foreground outline-none placeholder:text-muted-foreground/40"
                />
                <button type="button" onClick={() => patch({ stats: block.data.stats.filter((_, j) => j !== i) })} className="text-muted-foreground/40 hover:text-destructive text-xs">usuń</button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => patch({ stats: [...block.data.stats, { label: "", value: "" }] })} className="flex items-center gap-1.5 text-xs text-primary hover:underline">
            <Plus className="h-3.5 w-3.5" /> Dodaj statystykę
          </button>
        </div>
      );

    case "live_update":
      return (
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center gap-2 border-b border-border px-4 py-3">
            <Radio className="h-4 w-4 text-red-500" />
            <input
              value={block.data.title ?? ""}
              onChange={(e) => patch({ title: e.target.value })}
              placeholder="Tytuł relacji na żywo..."
              className="flex-1 bg-transparent text-sm font-bold text-foreground outline-none placeholder:text-muted-foreground/50"
            />
            <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">LIVE</span>
          </div>
          <div className="divide-y divide-border">
            {block.data.updates.map((update, i) => (
              <div key={i} className="flex gap-3 px-4 py-3">
                <input
                  value={update.time}
                  onChange={(e) => { const u = [...block.data.updates]; u[i] = { ...u[i], time: e.target.value }; patch({ updates: u }); }}
                  placeholder="00:00"
                  className="w-14 bg-transparent text-xs font-semibold text-primary outline-none placeholder:text-primary/40"
                />
                <input
                  value={update.content}
                  onChange={(e) => { const u = [...block.data.updates]; u[i] = { ...u[i], content: e.target.value }; patch({ updates: u }); }}
                  placeholder="Treść aktualizacji..."
                  className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/50"
                />
                <button type="button" onClick={() => patch({ updates: block.data.updates.filter((_, j) => j !== i) })} className="text-muted-foreground hover:text-destructive"><X className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>
          <div className="px-4 py-2">
            <button type="button" onClick={() => patch({ updates: [...block.data.updates, { time: "", content: "" }] })} className="flex items-center gap-1.5 text-xs text-primary hover:underline">
              <Plus className="h-3.5 w-3.5" /> Dodaj aktualizację
            </button>
          </div>
        </div>
      );

    case "sources_list":
      return (
        <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-2">
          <input
            value={block.data.title ?? ""}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="Tytuł (np. Źródła)..."
            className="w-full bg-transparent text-xs font-bold uppercase tracking-wide text-muted-foreground outline-none placeholder:text-muted-foreground/40"
          />
          {block.data.sources.map((src, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-primary text-sm">•</span>
              <input
                value={src.label}
                onChange={(e) => { const s = [...block.data.sources]; s[i] = { ...s[i], label: e.target.value }; patch({ sources: s }); }}
                placeholder="Nazwa źródła..."
                className="flex-1 bg-transparent text-xs text-muted-foreground outline-none placeholder:text-muted-foreground/40"
              />
              <input
                value={src.url ?? ""}
                onChange={(e) => { const s = [...block.data.sources]; s[i] = { ...s[i], url: e.target.value }; patch({ sources: s }); }}
                placeholder="URL (opcjonalnie)..."
                className="flex-1 bg-transparent text-xs text-muted-foreground outline-none placeholder:text-muted-foreground/40"
              />
              <button type="button" onClick={() => patch({ sources: block.data.sources.filter((_, j) => j !== i) })} className="text-muted-foreground hover:text-destructive"><X className="h-3.5 w-3.5" /></button>
            </div>
          ))}
          <button type="button" onClick={() => patch({ sources: [...block.data.sources, { label: "" }] })} className="flex items-center gap-1.5 text-xs text-primary hover:underline">
            <Plus className="h-3.5 w-3.5" /> Dodaj źródło
          </button>
        </div>
      );

    case "read_more":
      return (
        <div className="flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <ArrowRight className="h-5 w-5 shrink-0 text-primary" />
          <div className="flex-1 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Czytaj więcej</p>
            <input
              value={block.data.label ?? ""}
              onChange={(e) => patch({ label: e.target.value })}
              placeholder="Tytuł powiązanego artykułu..."
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/50"
            />
            <input
              value={block.data.url ?? ""}
              onChange={(e) => patch({ url: e.target.value })}
              placeholder="URL artykułu..."
              className="w-full bg-transparent text-xs text-muted-foreground outline-none placeholder:text-muted-foreground/40"
            />
          </div>
        </div>
      );

    case "context_box":
      return (
        <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-muted-foreground shrink-0" />
            <input
              value={block.data.title ?? ""}
              onChange={(e) => patch({ title: e.target.value })}
              placeholder="Tytuł kontekstu..."
              className="flex-1 bg-transparent text-sm font-semibold text-foreground outline-none placeholder:text-muted-foreground/50"
            />
          </div>
          <textarea
            value={block.data.content}
            onChange={(e) => patch({ content: e.target.value })}
            placeholder="Kontekst artykułu..."
            rows={3}
            className="w-full resize-none bg-transparent text-sm leading-relaxed text-foreground/80 outline-none placeholder:text-muted-foreground/50"
          />
        </div>
      );

    case "fact_check": {
      const verdictConfig: Record<string, { label: string; color: string; bg: string }> = {
        true: { label: "PRAWDA", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800" },
        false: { label: "FAŁSZ", color: "text-red-700", bg: "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800" },
        misleading: { label: "MYLĄCE", color: "text-amber-700", bg: "bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800" },
        unverified: { label: "NIEZWERYFIKOWANE", color: "text-muted-foreground", bg: "bg-muted/30 border-border" },
      };
      const cfg = verdictConfig[block.data.verdict];
      return (
        <div className={`rounded-xl border p-4 space-y-2 ${cfg.bg}`}>
          <div className="flex items-center gap-2">
            <select
              value={block.data.verdict}
              onChange={(e) => patch({ verdict: e.target.value as "true" | "false" | "misleading" | "unverified" })}
              className="rounded-lg border border-border bg-background/80 px-2 py-0.5 text-xs font-bold focus:outline-none"
            >
              <option value="true">PRAWDA</option>
              <option value="false">FAŁSZ</option>
              <option value="misleading">MYLĄCE</option>
              <option value="unverified">NIEZWERYFIKOWANE</option>
            </select>
          </div>
          <input
            value={block.data.claim}
            onChange={(e) => patch({ claim: e.target.value })}
            placeholder="Twierdzenie do weryfikacji..."
            className="w-full bg-transparent text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground/50"
          />
          <textarea
            value={block.data.explanation ?? ""}
            onChange={(e) => patch({ explanation: e.target.value })}
            placeholder="Wyjaśnienie (opcjonalnie)..."
            rows={2}
            className="w-full resize-none bg-transparent text-xs text-muted-foreground leading-relaxed outline-none placeholder:text-muted-foreground/40"
          />
        </div>
      );
    }

    case "newsletter_signup":
      return (
        <div className="rounded-2xl border border-border bg-card p-6 text-center space-y-2">
          <Mail className="mx-auto h-8 w-8 text-primary" />
          <input
            value={block.data.title ?? ""}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="Tytuł newslettera..."
            className="w-full bg-transparent text-center text-base font-bold text-foreground outline-none placeholder:text-muted-foreground/50"
          />
          <input
            value={block.data.description ?? ""}
            onChange={(e) => patch({ description: e.target.value })}
            placeholder="Opis (opcjonalnie)..."
            className="w-full bg-transparent text-center text-sm text-muted-foreground outline-none placeholder:text-muted-foreground/40"
          />
          <input
            value={block.data.buttonLabel ?? ""}
            onChange={(e) => patch({ buttonLabel: e.target.value })}
            placeholder="Tekst przycisku..."
            className="mx-auto block rounded-xl bg-primary px-4 py-2 text-center text-sm font-semibold text-primary-foreground outline-none placeholder:text-primary-foreground/60 w-40"
          />
        </div>
      );

    case "person_card":
      return (
        <div className="flex gap-4 rounded-2xl border border-border bg-card p-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-muted overflow-hidden">
            {block.data.imageUrl ? (
              <img src={block.data.imageUrl} alt={block.data.name} className="h-16 w-16 object-cover" />
            ) : (
              <User className="h-7 w-7 text-muted-foreground" />
            )}
          </div>
          <div className="flex-1 space-y-1.5">
            <input
              value={block.data.name}
              onChange={(e) => patch({ name: e.target.value })}
              placeholder="Imię i nazwisko..."
              className="w-full bg-transparent font-semibold text-foreground outline-none placeholder:text-muted-foreground/50"
            />
            <input
              value={block.data.role ?? ""}
              onChange={(e) => patch({ role: e.target.value })}
              placeholder="Stanowisko / rola..."
              className="w-full bg-transparent text-sm text-muted-foreground outline-none placeholder:text-muted-foreground/40"
            />
            <textarea
              value={block.data.bio ?? ""}
              onChange={(e) => patch({ bio: e.target.value })}
              placeholder="Krótki opis..."
              rows={2}
              className="w-full resize-none bg-transparent text-sm text-foreground/80 leading-relaxed outline-none placeholder:text-muted-foreground/40"
            />
            <input
              value={block.data.imageUrl ?? ""}
              onChange={(e) => patch({ imageUrl: e.target.value })}
              placeholder="URL zdjęcia..."
              className="w-full bg-transparent text-xs text-muted-foreground outline-none placeholder:text-muted-foreground/40"
            />
          </div>
        </div>
      );

    case "list":
      return (
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 mb-2">
            <button
              type="button"
              onClick={() => patch({ ordered: false })}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${!block.data.ordered ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:bg-muted"}`}
            >
              • Lista
            </button>
            <button
              type="button"
              onClick={() => patch({ ordered: true })}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${block.data.ordered ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:bg-muted"}`}
            >
              1. Numerowana
            </button>
          </div>
          {block.data.items.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-muted-foreground text-sm shrink-0 w-5 text-right">{block.data.ordered ? `${i + 1}.` : "•"}</span>
              <input
                value={item}
                onChange={(e) => { const items = [...block.data.items]; items[i] = e.target.value; patch({ items }); }}
                placeholder={`Element ${i + 1}...`}
                className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/50"
              />
              <button type="button" onClick={() => patch({ items: block.data.items.filter((_, j) => j !== i) })} className="text-muted-foreground hover:text-destructive"><X className="h-3.5 w-3.5" /></button>
            </div>
          ))}
          <button type="button" onClick={() => patch({ items: [...block.data.items, ""] })} className="flex items-center gap-1.5 text-xs text-primary hover:underline pl-7">
            <Plus className="h-3.5 w-3.5" /> Dodaj element
          </button>
        </div>
      );

    case "audio":
      return (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/20 p-4">
          <Music className="h-6 w-6 shrink-0 text-primary" />
          <div className="flex-1 space-y-1">
            <input
              value={block.data.title ?? ""}
              onChange={(e) => patch({ title: e.target.value })}
              placeholder="Tytuł audio..."
              className="w-full bg-transparent text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground/50"
            />
            <input
              value={block.data.url}
              onChange={(e) => patch({ url: e.target.value })}
              placeholder="URL pliku audio..."
              className="w-full bg-transparent text-xs text-muted-foreground outline-none placeholder:text-muted-foreground/40"
            />
          </div>
        </div>
      );

    case "social_embed":
      return (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/20 p-4">
          <Share2 className="h-6 w-6 shrink-0 text-muted-foreground" />
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium text-foreground">Social embed</p>
            <input
              value={block.data.url}
              onChange={(e) => patch({ url: e.target.value })}
              placeholder="URL posta (Twitter, Facebook, Instagram...)..."
              className="w-full bg-transparent text-xs text-muted-foreground outline-none placeholder:text-muted-foreground/40"
            />
          </div>
        </div>
      );

    case "map_embed":
      return (
        <div className="space-y-2">
          {block.data.url ? (
            <div className="overflow-hidden rounded-xl border border-border">
              <iframe src={block.data.url} className="h-64 w-full" />
            </div>
          ) : (
            <div className="flex h-40 items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/20">
              <div className="text-center">
                <MapPin className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">Wklej URL mapy poniżej</p>
              </div>
            </div>
          )}
          <input
            value={block.data.url}
            onChange={(e) => patch({ url: e.target.value })}
            placeholder="URL mapy (Google Maps embed URL)..."
            className="w-full rounded-lg border border-border bg-muted/20 px-3 py-1.5 text-xs text-foreground outline-none placeholder:text-muted-foreground/50 focus:border-primary/50"
          />
        </div>
      );

    case "gallery":
      return (
        <div className="space-y-2">
          {block.data.images.length > 0 ? (
            <div className="grid grid-cols-3 gap-2">
              {block.data.images.map((img, i) => (
                <div key={i} className="relative group">
                  <img src={img.src} alt={img.alt || ""} className="aspect-square w-full rounded-lg object-cover" />
                  <button
                    type="button"
                    onClick={() => patch({ images: block.data.images.filter((_, j) => j !== i) })}
                    className="absolute top-1 right-1 rounded-full bg-background/80 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-3 w-3 text-destructive" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-32 items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30">
              <div className="text-center">
                <ImageIcon className="mx-auto h-6 w-6 text-muted-foreground/50" />
                <p className="mt-1 text-xs text-muted-foreground">Galeria zdjęć</p>
              </div>
            </div>
          )}
          <div className="flex gap-2">
            <input
              placeholder="URL zdjęcia do galerii..."
              className="flex-1 rounded-lg border border-border bg-muted/20 px-3 py-1.5 text-xs text-foreground outline-none placeholder:text-muted-foreground/50 focus:border-primary/50"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const val = (e.target as HTMLInputElement).value.trim();
                  if (val) {
                    patch({ images: [...block.data.images, { src: val, alt: "" }] });
                    (e.target as HTMLInputElement).value = "";
                  }
                }
              }}
            />
            <span className="flex items-center text-xs text-muted-foreground">Enter ↵</span>
          </div>
        </div>
      );

    default:
      return (
        <div className="rounded-xl border border-dashed border-border bg-muted/20 p-4 text-center text-sm text-muted-foreground">
          Nieznany typ bloku — brak edytora
        </div>
      );
  }
}

// ─── Types ────────────────────────────────────────────────────────────────────
interface BlockCanvasProps {
  blocks: ArticleContentBlock[];
  onChange: (blocks: ArticleContentBlock[]) => void;
}

// ─── Block Library Modal ──────────────────────────────────────────────────────
function BlockLibraryModal({
  open, onClose, onSelect, recentTypes,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (type: ArticleContentBlockType) => void;
  recentTypes: string[];
}) {
  const [query, setQuery] = useState("");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CONTENT_BLOCKS;
    return CONTENT_BLOCKS.filter((b) =>
      [b.label, b.desc, ...(b.keywords ?? [])].some((s) => s.toLowerCase().includes(q)),
    );
  }, [query]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-start justify-center bg-background/70 backdrop-blur-sm pt-16 px-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: -8 }}
        transition={{ duration: 0.15 }}
        className="w-full max-w-3xl rounded-3xl border border-border bg-popover shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-border p-4">
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-background px-3 py-2.5">
            <Search className="h-4 w-4 text-muted-foreground shrink-0" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Szukaj bloków: obraz, cytat, timeline, ankieta..."
              className="h-6 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          {recentTypes.length > 0 && !query && (
            <div className="mt-3 flex flex-wrap gap-2">
              {recentTypes
                .map((t) => CONTENT_BLOCKS.find((b) => b.type === t))
                .filter((b): b is NonNullable<typeof b> => Boolean(b))
                .map((block) => {
                  return (
                    <button
                      key={`recent-${block.type}`}
                      type="button"
                      onClick={() => onSelect(block.type as ArticleContentBlockType)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      <Clock3 className="h-3 w-3 text-muted-foreground" />
                      {block.label}
                    </button>
                  );
                })}
            </div>
          )}
        </div>
        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5">
          {CONTENT_BLOCK_GROUPS.map((group) => {
            const groupBlocks = filtered.filter((b) => b.group === group.key);
            if (!groupBlocks.length) return null;
            return (
              <div key={group.key}>
                <div className={`mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] ${group.color}`}>{group.label}</div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {groupBlocks.map((blk) => {
                    const Icon = blk.icon;
                    return (
                      <button
                        key={blk.type}
                        type="button"
                        onClick={() => onSelect(blk.type as ArticleContentBlockType)}
                        className="flex items-start gap-3 rounded-2xl border border-border bg-card p-3 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
                      >
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${blk.color ?? "bg-muted"} text-primary`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-foreground">{blk.label}</div>
                          <div className="mt-0.5 text-xs text-muted-foreground leading-relaxed">{blk.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}

// ─── Add block button ─────────────────────────────────────────────────────────
function AddBlockButton({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="group flex items-center gap-3 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
      <div className="h-px flex-1 bg-border/40 transition-colors group-hover:bg-primary/20" />
      <button
        type="button"
        onClick={onAdd}
        className="flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-border bg-background text-muted-foreground transition-all hover:border-primary hover:bg-primary/5 hover:text-primary"
      >
        <Plus className="h-3 w-3" />
      </button>
      <div className="h-px flex-1 bg-border/40 transition-colors group-hover:bg-primary/20" />
    </div>
  );
}

// ─── Single draggable block row ───────────────────────────────────────────────
function BlockRow({
  block,
  index,
  total,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  onDuplicate,
  onMove,
  onToggleHidden,
  onAddAfter,
}: {
  block: ArticleContentBlock;
  index: number;
  total: number;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (b: ArticleContentBlock) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onMove: (dir: "up" | "down") => void;
  onToggleHidden: () => void;
  onAddAfter: () => void;
}) {
  const dragControls = useDragControls();
  const isHidden = block.settings?.hidden;
  const blockMeta = CONTENT_BLOCKS.find((b) => b.type === block.type);

  return (
    <Reorder.Item
      key={block.id}
      value={block}
      dragListener={false}
      dragControls={dragControls}
    >
      <div className="group relative">
        <div
          className={`relative flex gap-0 rounded-2xl border transition-all duration-150 ${
            isSelected
              ? "border-primary/40 shadow-sm shadow-primary/10 ring-1 ring-primary/20 bg-background"
              : "border-transparent hover:border-border/60 bg-transparent"
          } ${isHidden ? "opacity-40" : ""}`}
        >
          {/* Left gutter: drag handle + block type */}
          <div
            className={`flex w-10 shrink-0 flex-col items-center gap-1 pt-3 pb-2 transition-opacity ${
              isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
          >
            <button
              type="button"
              title="Przeciągnij aby zmienić kolejność"
              onPointerDown={(e) => dragControls.start(e)}
              className="cursor-grab rounded-md p-1 text-muted-foreground/60 hover:bg-muted hover:text-muted-foreground active:cursor-grabbing touch-none"
            >
              <GripVertical className="h-4 w-4" />
            </button>
            {blockMeta && (
              <div className={`flex h-6 w-6 items-center justify-center rounded-lg ${blockMeta.color ?? "bg-muted"}`}>
                <blockMeta.icon className="h-3 w-3 text-primary" />
              </div>
            )}
          </div>

          {/* Block content */}
          <div className="flex-1 min-w-0 py-3 pr-3" onClick={onSelect}>
            <InlineBlockEditor block={block} onChange={onUpdate} />
          </div>

          {/* Right action bar */}
          <div
            className={`flex shrink-0 flex-col items-center gap-0.5 pt-2 pb-2 pr-1.5 transition-opacity ${
              isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
          >
            <button
              type="button"
              title="Przesuń w górę"
              onClick={(e) => { e.stopPropagation(); onMove("up"); }}
              disabled={index === 0}
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-20"
            >
              <ChevronUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Przesuń w dół"
              onClick={(e) => { e.stopPropagation(); onMove("down"); }}
              disabled={index === total - 1}
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-20"
            >
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            <div className="my-0.5 h-px w-4 bg-border" />
            <button
              type="button"
              title={isHidden ? "Pokaż" : "Ukryj"}
              onClick={(e) => { e.stopPropagation(); onToggleHidden(); }}
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {isHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              title="Duplikuj"
              onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <div className="my-0.5 h-px w-4 bg-border" />
            <button
              type="button"
              title="Usuń blok"
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Add block between — shown on hover */}
        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          <AddBlockButton onAdd={onAddAfter} />
        </div>
      </div>
    </Reorder.Item>
  );
}

// ─── Main BlockCanvas ─────────────────────────────────────────────────────────
export default function BlockCanvas({ blocks, onChange }: BlockCanvasProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [insertAfterIndex, setInsertAfterIndex] = useState<number | null>(null);
  const [recentTypes, setRecentTypes] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("block_canvas_recent") ?? "[]"); } catch { return []; }
  });

  const registerRecent = (type: string) => {
    const next = [type, ...recentTypes.filter((t) => t !== type)].slice(0, 6);
    setRecentTypes(next);
    try { localStorage.setItem("block_canvas_recent", JSON.stringify(next)); } catch {}
  };

  const handleAddBlock = (type: ArticleContentBlockType) => {
    const newBlock = createBlock(type);
    registerRecent(type);
    const insertAt = insertAfterIndex !== null ? insertAfterIndex + 1 : blocks.length;
    const next = [...blocks];
    next.splice(insertAt, 0, newBlock);
    onChange(next);
    setSelectedId(newBlock.id);
    setLibraryOpen(false);
    setInsertAfterIndex(null);
  };

  const handleOpenLibrary = (afterIndex: number | null) => {
    setInsertAfterIndex(afterIndex);
    setLibraryOpen(true);
  };

  const handleUpdateBlock = (updated: ArticleContentBlock) => {
    onChange(blocks.map((b) => (b.id === updated.id ? updated : b)));
  };

  const handleDeleteBlock = (id: string) => {
    onChange(blocks.filter((b) => b.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleDuplicateBlock = (id: string) => {
    const idx = blocks.findIndex((b) => b.id === id);
    if (idx === -1) return;
    const original = blocks[idx];
    const duplicate = { ...original, id: `block_${Date.now()}_${Math.random().toString(36).slice(2, 7)}` };
    const next = [...blocks];
    next.splice(idx + 1, 0, duplicate);
    onChange(next);
    setSelectedId(duplicate.id);
  };

  const handleMoveBlock = (id: string, direction: "up" | "down") => {
    const idx = blocks.findIndex((b) => b.id === id);
    if (idx === -1) return;
    const next = [...blocks];
    if (direction === "up" && idx > 0) [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
    else if (direction === "down" && idx < next.length - 1) [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
    onChange(next);
  };

  const handleToggleHidden = (id: string) => {
    const block = blocks.find((b) => b.id === id);
    if (!block) return;
    handleUpdateBlock({ ...block, settings: { ...block.settings, hidden: !block.settings?.hidden } } as ArticleContentBlock);
  };

  return (
    <div className="h-full overflow-y-auto bg-background">
      <div className="mx-auto max-w-[760px] px-2 py-6">
        {/* Top add button */}
        <div className="mb-2 flex items-center gap-3">
          <div className="h-px flex-1 bg-border/30" />
          <button
            type="button"
            onClick={() => handleOpenLibrary(null)}
            className="flex items-center gap-2 rounded-xl border border-dashed border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:border-primary hover:bg-primary/5 hover:text-primary"
          >
            <Plus className="h-3.5 w-3.5" />
            Dodaj blok
          </button>
          <div className="h-px flex-1 bg-border/30" />
        </div>

        {blocks.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-20 text-center"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl border-2 border-dashed border-border bg-muted/20">
              <Sparkles className="h-7 w-7 text-muted-foreground/40" />
            </div>
            <p className="text-base font-semibold text-foreground">Zacznij budować artykuł</p>
            <p className="mt-1 text-sm text-muted-foreground">Kliknij + aby dodać pierwszy blok treści</p>
            <button
              type="button"
              onClick={() => handleOpenLibrary(null)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Dodaj pierwszy blok
            </button>
          </motion.div>
        )}

        <Reorder.Group axis="y" values={blocks} onReorder={onChange} className="space-y-0">
          {blocks.map((block, index) => (
            <BlockRow
              key={block.id}
              block={block}
              index={index}
              total={blocks.length}
              isSelected={selectedId === block.id}
              onSelect={() => setSelectedId(selectedId === block.id ? null : block.id)}
              onUpdate={handleUpdateBlock}
              onDelete={() => handleDeleteBlock(block.id)}
              onDuplicate={() => handleDuplicateBlock(block.id)}
              onMove={(dir) => handleMoveBlock(block.id, dir)}
              onToggleHidden={() => handleToggleHidden(block.id)}
              onAddAfter={() => handleOpenLibrary(index)}
            />
          ))}
        </Reorder.Group>
      </div>

      <BlockLibraryModal
        open={libraryOpen}
        onClose={() => { setLibraryOpen(false); setInsertAfterIndex(null); }}
        onSelect={handleAddBlock}
        recentTypes={recentTypes}
      />
    </div>
  );
}
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import UnderlineExtension from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold, Italic, Underline, Strikethrough,
  AlignLeft, AlignCenter, AlignRight,
  List, ListOrdered, Quote, Minus,
  Link2, Image, Code, Hash,
  Undo, Redo, Type,
} from "lucide-react";
import { useEffect } from "react";

function TipBtn({ onClick, active, title, children }: { onClick: () => void; active?: boolean; title: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={e => { e.preventDefault(); onClick(); }}
      className={`p-1.5 rounded-md transition-all ${active ? "bg-primary text-primary-foreground" : "hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground"}`}
    >
      {children}
    </button>
  );
}

export function WysiwygToolbar({ editor }: { editor: ReturnType<typeof useEditor> }) {
  if (!editor) return null;
  const addImage = () => { const url = window.prompt("URL zdjęcia:"); if (url) editor.chain().focus().setImage({ src: url }).run(); };
  const setLink = () => { const url = window.prompt("URL linku:"); if (url) editor.chain().focus().setLink({ href: url }).run(); else editor.chain().focus().unsetLink().run(); };

  return (
    <div className="flex items-center gap-0.5 p-2 bg-muted/50 border-b border-border flex-wrap sticky top-0 z-10">
      <TipBtn onClick={() => editor.chain().focus().undo().run()} title="Cofnij"><Undo className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().redo().run()} title="Ponów"><Redo className="w-3.5 h-3.5" /></TipBtn>
      <div className="w-px h-4 bg-border mx-1" />
      <TipBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })} title="H2"><span className="text-xs font-bold">H2</span></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })} title="H3"><span className="text-xs font-bold">H3</span></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().setParagraph().run()} active={editor.isActive("paragraph")} title="Akapit"><Type className="w-3.5 h-3.5" /></TipBtn>
      <div className="w-px h-4 bg-border mx-1" />
      <TipBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")} title="Pogrubienie"><Bold className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")} title="Kursywa"><Italic className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} title="Podkreślenie"><Underline className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")} title="Przekreślenie"><Strikethrough className="w-3.5 h-3.5" /></TipBtn>
      <div className="w-px h-4 bg-border mx-1" />
      <TipBtn onClick={() => editor.chain().focus().setTextAlign("left").run()} active={editor.isActive({ textAlign: "left" })} title="Do lewej"><AlignLeft className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().setTextAlign("center").run()} active={editor.isActive({ textAlign: "center" })} title="Wyśrodkuj"><AlignCenter className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().setTextAlign("right").run()} active={editor.isActive({ textAlign: "right" })} title="Do prawej"><AlignRight className="w-3.5 h-3.5" /></TipBtn>
      <div className="w-px h-4 bg-border mx-1" />
      <TipBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")} title="Lista punktowana"><List className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")} title="Lista numerowana"><ListOrdered className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")} title="Cytat"><Quote className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Separator"><Minus className="w-3.5 h-3.5" /></TipBtn>
      <div className="w-px h-4 bg-border mx-1" />
      <TipBtn onClick={setLink} active={editor.isActive("link")} title="Link"><Link2 className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={addImage} title="Wstaw zdjęcie"><Image className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive("code")} title="Kod inline"><Code className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive("codeBlock")} title="Blok kodu"><Hash className="w-3.5 h-3.5" /></TipBtn>
    </div>
  );
}

interface TiptapEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
}

export default function TiptapEditor({ value, onChange, placeholder = "Zacznij pisać treść artykułu...", className = "" }: TiptapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      ImageExtension,
      LinkExtension.configure({ openOnClick: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      UnderlineExtension,
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // Sync external value changes (e.g. when loading an existing article)
  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [value, editor]);

  return (
    <div className={`rounded-xl border border-border overflow-hidden bg-background ${className}`}>
      <WysiwygToolbar editor={editor} />
      <EditorContent
        editor={editor}
        className="prose prose-sm max-w-none p-4 min-h-[320px] focus-within:outline-none [&_.ProseMirror]:outline-none [&_.ProseMirror]:min-h-[280px]"
      />
    </div>
  );
}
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
  Link2, Image, Code,
  Undo, Redo, Type, Heading2, Heading3,
} from "lucide-react";
import { useEffect } from "react";

function TipBtn({ onClick, active, title, children }: { onClick: () => void; active?: boolean; title: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={e => { e.preventDefault(); onClick(); }}
      className={`p-1.5 rounded transition-all ${
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <div className="w-px h-5 bg-border/70 mx-0.5 flex-shrink-0" />;
}

export function WysiwygToolbar({ editor }: { editor: ReturnType<typeof useEditor> }) {
  if (!editor) return null;
  const addImage = () => { const url = window.prompt("URL zdjęcia:"); if (url) editor.chain().focus().setImage({ src: url }).run(); };
  const setLink = () => { const url = window.prompt("URL linku:"); if (url) editor.chain().focus().setLink({ href: url }).run(); else editor.chain().focus().unsetLink().run(); };

  return (
    <div className="flex items-center gap-0.5 px-2 py-1.5 bg-muted/40 border-b border-border flex-wrap sticky top-0 z-10">
      {/* Historia */}
      <TipBtn onClick={() => editor.chain().focus().undo().run()} title="Cofnij (Ctrl+Z)"><Undo className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().redo().run()} title="Ponów (Ctrl+Y)"><Redo className="w-3.5 h-3.5" /></TipBtn>
      <Divider />
      {/* Nagłówki */}
      <TipBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })} title="Nagłówek H2 — duży śródtytuł sekcji"><Heading2 className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })} title="Nagłówek H3 — mniejszy śródtytuł"><Heading3 className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().setParagraph().run()} active={editor.isActive("paragraph")} title="Akapit — normalny tekst"><Type className="w-3.5 h-3.5" /></TipBtn>
      <Divider />
      {/* Formatowanie inline */}
      <TipBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")} title="Pogrubienie (Ctrl+B)"><Bold className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")} title="Kursywa (Ctrl+I)"><Italic className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} title="Podkreślenie (Ctrl+U)"><Underline className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")} title="Przekreślenie"><Strikethrough className="w-3.5 h-3.5" /></TipBtn>
      <Divider />
      {/* Wyrównanie */}
      <TipBtn onClick={() => editor.chain().focus().setTextAlign("left").run()} active={editor.isActive({ textAlign: "left" })} title="Wyrównaj do lewej"><AlignLeft className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().setTextAlign("center").run()} active={editor.isActive({ textAlign: "center" })} title="Wyśrodkuj"><AlignCenter className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().setTextAlign("right").run()} active={editor.isActive({ textAlign: "right" })} title="Wyrównaj do prawej"><AlignRight className="w-3.5 h-3.5" /></TipBtn>
      <Divider />
      {/* Listy i bloki */}
      <TipBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")} title="Lista punktowana"><List className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")} title="Lista numerowana"><ListOrdered className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")} title="Cytat blokowy"><Quote className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Linia podziału"><Minus className="w-3.5 h-3.5" /></TipBtn>
      <Divider />
      {/* Media i linki */}
      <TipBtn onClick={setLink} active={editor.isActive("link")} title="Wstaw / edytuj link"><Link2 className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={addImage} title="Wstaw zdjęcie z URL"><Image className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive("code")} title="Kod inline"><Code className="w-3.5 h-3.5" /></TipBtn>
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
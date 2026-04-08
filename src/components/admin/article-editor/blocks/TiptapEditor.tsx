import { useEditor, EditorContent } from "@tiptap/react";
import { createPortal } from "react-dom";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import UnderlineExtension from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import Highlight from "@tiptap/extension-highlight";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import FontFamily from "@tiptap/extension-font-family";
import {
  Bold, Italic, Underline, Strikethrough,
  AlignLeft, AlignCenter, AlignRight, AlignJustify,
  List, ListOrdered, Quote, Minus,
  Link2, Image, Code,
  Undo, Redo, Heading2, Heading3,
  Highlighter, ChevronDown, Palette, Type,
} from "lucide-react";
import { useEffect, useState, useRef, useCallback } from "react";

function TipBtn({ onClick, active, title, children, className = "" }: { onClick: () => void; active?: boolean; title: string; children: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={e => { e.preventDefault(); onClick(); }}
      className={`p-1.5 rounded-md transition-all ${
        active
          ? "bg-primary/15 text-primary shadow-sm ring-1 ring-primary/20"
          : "hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <div className="w-px h-4 bg-border mx-0.5 flex-shrink-0 self-center" />;
}

const TEXT_STYLES = [
  { label: "Akapit", value: "paragraph", action: (editor: ReturnType<typeof useEditor>) => editor?.chain().focus().setParagraph().run() },
  { label: "Nagłówek H1", value: "h1", action: (editor: ReturnType<typeof useEditor>) => editor?.chain().focus().toggleHeading({ level: 1 }).run() },
  { label: "Śródtytuł H2", value: "h2", action: (editor: ReturnType<typeof useEditor>) => editor?.chain().focus().toggleHeading({ level: 2 }).run() },
  { label: "Śródtytuł H3", value: "h3", action: (editor: ReturnType<typeof useEditor>) => editor?.chain().focus().toggleHeading({ level: 3 }).run() },
  { label: "Śródtytuł H4", value: "h4", action: (editor: ReturnType<typeof useEditor>) => editor?.chain().focus().toggleHeading({ level: 4 }).run() },
];

const FONT_FAMILIES = [
  { label: "Domyślna", value: "" },
  { label: "Georgia (Szeryfowa)", value: "Georgia, serif" },
  { label: "Times New Roman", value: "'Times New Roman', Times, serif" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Helvetica", value: "Helvetica, Arial, sans-serif" },
  { label: "Verdana", value: "Verdana, Geneva, sans-serif" },
  { label: "Trebuchet MS", value: "'Trebuchet MS', sans-serif" },
  { label: "Courier New (Mono)", value: "'Courier New', Courier, monospace" },
];

const FONT_SIZES = [
  { label: "Mały (12px)", value: "12px" },
  { label: "Normalny (14px)", value: "14px" },
  { label: "Standardowy (16px)", value: "16px" },
  { label: "Duży (18px)", value: "18px" },
  { label: "Większy (20px)", value: "20px" },
  { label: "Nagłówek (24px)", value: "24px" },
  { label: "Duży nagłówek (32px)", value: "32px" },
];

const TEXT_COLORS = [
  { label: "Domyślny", value: "" },
  { label: "Czarny", value: "#000000" },
  { label: "Ciemnoszary", value: "#374151" },
  { label: "Szary", value: "#6B7280" },
  { label: "Czerwony", value: "#DC2626" },
  { label: "Pomarańczowy", value: "#EA580C" },
  { label: "Żółty", value: "#CA8A04" },
  { label: "Zielony", value: "#16A34A" },
  { label: "Niebieski", value: "#2563EB" },
  { label: "Fioletowy", value: "#7C3AED" },
  { label: "Różowy", value: "#DB2777" },
  { label: "Biały", value: "#FFFFFF" },
];

function GenericDropdown({ label, items, onSelect, minWidth = "140px" }: {
  label: string;
  items: { label: string; value: string; style?: React.CSSProperties }[];
  onSelect: (value: string) => void;
  minWidth?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onMouseDown={e => { e.preventDefault(); setOpen(o => !o); }}
        className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-muted-foreground hover:bg-background hover:text-foreground transition-all"
        style={{ minWidth }}
      >
        <span className="truncate">{label}</span>
        <ChevronDown className="w-3 h-3 flex-shrink-0" />
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-1 z-50 bg-popover border border-border rounded-xl shadow-xl overflow-hidden overflow-y-auto max-h-64" style={{ minWidth }}>
          {items.map(item => (
            <button
              key={item.value}
              type="button"
              onMouseDown={e => { e.preventDefault(); onSelect(item.value); setOpen(false); }}
              className="w-full text-left px-3 py-2 text-xs hover:bg-muted transition-colors font-medium"
              style={item.style}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TextStyleDropdown({ editor }: { editor: ReturnType<typeof useEditor> }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const current = editor?.isActive("heading", { level: 1 }) ? "Nagłówek H1"
    : editor?.isActive("heading", { level: 2 }) ? "Śródtytuł H2"
    : editor?.isActive("heading", { level: 3 }) ? "Śródtytuł H3"
    : editor?.isActive("heading", { level: 4 }) ? "Śródtytuł H4"
    : "Akapit";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onMouseDown={e => { e.preventDefault(); setOpen(o => !o); }}
        className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-muted-foreground hover:bg-background hover:text-foreground transition-all min-w-[100px]"
      >
        <span className="truncate">{current}</span>
        <ChevronDown className="w-3 h-3 flex-shrink-0" />
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-1 z-50 bg-popover border border-border rounded-xl shadow-xl overflow-hidden min-w-[160px]">
          {TEXT_STYLES.map(s => (
            <button
              key={s.value}
              type="button"
              onMouseDown={e => { e.preventDefault(); if (editor) s.action(editor); setOpen(false); }}
              className="w-full text-left px-3 py-2 text-xs hover:bg-muted transition-colors font-medium"
            >
              {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ColorPickerDropdown({ editor }: { editor: ReturnType<typeof useEditor> }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const currentColor = editor?.getAttributes("textStyle")?.color || "";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onMouseDown={e => { e.preventDefault(); setOpen(o => !o); }}
        className="flex items-center gap-1 p-1.5 rounded-md text-xs font-medium text-muted-foreground hover:bg-background hover:text-foreground transition-all"
        title="Kolor tekstu"
      >
        <div className="relative">
          <Palette className="w-3.5 h-3.5" />
          {currentColor && (
            <div
              className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-background"
              style={{ backgroundColor: currentColor }}
            />
          )}
        </div>
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-1 z-50 bg-popover border border-border rounded-xl shadow-xl overflow-hidden min-w-[160px]">
          <div className="px-2.5 py-1.5 border-b border-border">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Kolor tekstu</p>
          </div>
          <div className="p-2 grid grid-cols-6 gap-1">
            {TEXT_COLORS.map(c => (
              <button
                key={c.value}
                type="button"
                title={c.label}
                onMouseDown={e => {
                  e.preventDefault();
                  if (c.value) {
                    editor?.chain().focus().setColor(c.value).run();
                  } else {
                    editor?.chain().focus().unsetColor().run();
                  }
                  setOpen(false);
                }}
                className="w-6 h-6 rounded-md border border-border hover:scale-110 transition-transform flex items-center justify-center"
                style={{ backgroundColor: c.value || "transparent" }}
              >
                {!c.value && <span className="text-[8px] text-muted-foreground font-bold">A</span>}
              </button>
            ))}
          </div>
          <div className="px-2 pb-2">
            <input
              type="color"
              className="w-full h-7 rounded cursor-pointer border border-border"
              onInput={e => {
                editor?.chain().focus().setColor((e.target as HTMLInputElement).value).run();
              }}
              title="Własny kolor"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function WysiwygToolbar({ editor }: { editor: ReturnType<typeof useEditor> }) {
  if (!editor) return null;
  const addImage = () => { const url = window.prompt("URL zdjęcia:"); if (url) editor.chain().focus().setImage({ src: url }).run(); };
  const setLink = () => { const url = window.prompt("URL linku:"); if (url) editor.chain().focus().setLink({ href: url }).run(); else editor.chain().focus().unsetLink().run(); };

  const currentFont = editor.getAttributes("textStyle")?.fontFamily || "";
  const currentFontLabel = FONT_FAMILIES.find(f => f.value === currentFont)?.label ?? "Czcionka";

  return (
    <div className="flex items-center gap-0.5 px-2.5 py-2 bg-muted/30 border-b border-border flex-wrap sticky top-0 z-10">
      {/* Row 1: History + Style + Font */}
      <TipBtn onClick={() => editor.chain().focus().undo().run()} title="Cofnij (Ctrl+Z)"><Undo className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().redo().run()} title="Ponów (Ctrl+Y)"><Redo className="w-3.5 h-3.5" /></TipBtn>
      <Divider />
      <TextStyleDropdown editor={editor} />
      <Divider />
      {/* Font family */}
      <GenericDropdown
        label={currentFontLabel}
        minWidth="130px"
        items={FONT_FAMILIES.map(f => ({
          label: f.label,
          value: f.value,
          style: f.value ? { fontFamily: f.value } : undefined,
        }))}
        onSelect={val => {
          if (val) {
            editor.chain().focus().setFontFamily(val).run();
          } else {
            editor.chain().focus().unsetFontFamily().run();
          }
        }}
      />
      <Divider />
      {/* Font size */}
      <GenericDropdown
        label="Rozmiar"
        minWidth="120px"
        items={FONT_SIZES.map(s => ({
          label: s.label,
          value: s.value,
          style: { fontSize: s.value },
        }))}
        onSelect={val => {
          editor.chain().focus().setMark("textStyle", { fontSize: val }).run();
        }}
      />
      <Divider />
      {/* Formatting */}
      <TipBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")} title="Pogrubienie (Ctrl+B)"><Bold className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")} title="Kursywa (Ctrl+I)"><Italic className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} title="Podkreślenie (Ctrl+U)"><Underline className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")} title="Przekreślenie"><Strikethrough className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleHighlight().run()} active={editor.isActive("highlight")} title="Wyróżnienie tekstu"><Highlighter className="w-3.5 h-3.5" /></TipBtn>
      <ColorPickerDropdown editor={editor} />
      <Divider />
      {/* Alignment */}
      <TipBtn onClick={() => editor.chain().focus().setTextAlign("left").run()} active={editor.isActive({ textAlign: "left" })} title="Do lewej"><AlignLeft className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().setTextAlign("center").run()} active={editor.isActive({ textAlign: "center" })} title="Wyśrodkuj"><AlignCenter className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().setTextAlign("right").run()} active={editor.isActive({ textAlign: "right" })} title="Do prawej"><AlignRight className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().setTextAlign("justify").run()} active={editor.isActive({ textAlign: "justify" })} title="Justuj"><AlignJustify className="w-3.5 h-3.5" /></TipBtn>
      <Divider />
      {/* Lists */}
      <TipBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")} title="Lista punktowana"><List className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")} title="Lista numerowana"><ListOrdered className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")} title="Cytat blokowy"><Quote className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Linia podziału"><Minus className="w-3.5 h-3.5" /></TipBtn>
      <Divider />
      {/* Media */}
      <TipBtn onClick={setLink} active={editor.isActive("link")} title="Wstaw / edytuj link"><Link2 className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={addImage} title="Wstaw zdjęcie z URL"><Image className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive("code")} title="Kod inline"><Code className="w-3.5 h-3.5" /></TipBtn>
    </div>
  );
}

// Floating bubble menu — uses portal + fixed positioning to avoid overflow-hidden clipping
function FloatingBubbleMenu({ editor }: { editor: ReturnType<typeof useEditor> }) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [visible, setVisible] = useState(false);

  const updatePosition = useCallback(() => {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    if (from === to) { setVisible(false); return; }

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) { setVisible(false); return; }

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (rect.width === 0) { setVisible(false); return; }

    setPos({
      top: rect.top + window.scrollY - 52,
      left: Math.max(8, rect.left + window.scrollX + rect.width / 2 - 160),
    });
    setVisible(true);
  }, [editor]);

  useEffect(() => {
    if (!editor) return;
    editor.on("selectionUpdate", updatePosition);
    const hideOnBlur = () => setTimeout(() => setVisible(false), 200);
    editor.on("blur", hideOnBlur);
    return () => {
      editor.off("selectionUpdate", updatePosition);
      editor.off("blur", hideOnBlur);
    };
  }, [editor, updatePosition]);

  if (!visible || !pos || !editor) return null;

  const setLink = () => { const url = window.prompt("URL linku:"); if (url) editor.chain().focus().setLink({ href: url }).run(); else editor.chain().focus().unsetLink().run(); };

  return createPortal(
    <div
      className="fixed z-[9999] flex items-center gap-0.5 px-1.5 py-1 bg-popover border border-border rounded-xl shadow-xl pointer-events-auto"
      style={{ top: pos.top, left: pos.left }}
      onMouseDown={e => e.preventDefault()}
    >
      <button type="button" onMouseDown={e => { e.preventDefault(); editor.chain().focus().toggleBold().run(); }}
        className={`p-1.5 rounded-md transition-all ${editor.isActive("bold") ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`} title="Pogrubienie">
        <Bold className="w-3.5 h-3.5" />
      </button>
      <button type="button" onMouseDown={e => { e.preventDefault(); editor.chain().focus().toggleItalic().run(); }}
        className={`p-1.5 rounded-md transition-all ${editor.isActive("italic") ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`} title="Kursywa">
        <Italic className="w-3.5 h-3.5" />
      </button>
      <button type="button" onMouseDown={e => { e.preventDefault(); editor.chain().focus().toggleUnderline().run(); }}
        className={`p-1.5 rounded-md transition-all ${editor.isActive("underline") ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`} title="Podkreślenie">
        <Underline className="w-3.5 h-3.5" />
      </button>
      <button type="button" onMouseDown={e => { e.preventDefault(); editor.chain().focus().toggleHighlight().run(); }}
        className={`p-1.5 rounded-md transition-all ${editor.isActive("highlight") ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`} title="Wyróżnienie">
        <Highlighter className="w-3.5 h-3.5" />
      </button>
      <div className="w-px h-4 bg-border mx-0.5" />
      <button type="button" onMouseDown={e => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 2 }).run(); }}
        className={`p-1.5 rounded-md transition-all ${editor.isActive("heading", { level: 2 }) ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`} title="H2">
        <Heading2 className="w-3.5 h-3.5" />
      </button>
      <button type="button" onMouseDown={e => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 3 }).run(); }}
        className={`p-1.5 rounded-md transition-all ${editor.isActive("heading", { level: 3 }) ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`} title="H3">
        <Heading3 className="w-3.5 h-3.5" />
      </button>
      <div className="w-px h-4 bg-border mx-0.5" />
      <button type="button" onMouseDown={e => { e.preventDefault(); setLink(); }}
        className={`p-1.5 rounded-md transition-all ${editor.isActive("link") ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`} title="Link">
        <Link2 className="w-3.5 h-3.5" />
      </button>
      <button type="button" onMouseDown={e => { e.preventDefault(); editor.chain().focus().toggleBlockquote().run(); }}
        className={`p-1.5 rounded-md transition-all ${editor.isActive("blockquote") ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`} title="Cytat">
        <Quote className="w-3.5 h-3.5" />
      </button>
    </div>,
    document.body
  );
}

// Slash command menu — uses portal + fixed positioning
function SlashCommandMenu({ editor, onInsertBlock }: { editor: ReturnType<typeof useEditor>; onInsertBlock: (type: string) => void }) {
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [query, setQuery] = useState("");

  const SLASH_ITEMS = [
    { type: "h2", label: "Śródtytuł H2", icon: "H2" },
    { type: "h3", label: "Śródtytuł H3", icon: "H3" },
    { type: "quote", label: "Cytat", icon: "❝" },
    { type: "expertquote", label: "Cytat eksperta", icon: "💬" },
    { type: "info_box", label: "Ramka info", icon: "ℹ" },
    { type: "alert", label: "Alert", icon: "⚠" },
    { type: "key_points", label: "Kluczowe punkty", icon: "★" },
    { type: "faq", label: "FAQ", icon: "?" },
    { type: "cta", label: "CTA", icon: "→" },
    { type: "pros_cons", label: "Plusy i minusy", icon: "±" },
    { type: "list", label: "Lista", icon: "•" },
    { type: "orderedlist", label: "Lista numerowana", icon: "1." },
    { type: "separator", label: "Separator", icon: "—" },
  ];

  const filtered = query ? SLASH_ITEMS.filter(i => i.label.toLowerCase().includes(query.toLowerCase())) : SLASH_ITEMS;

  useEffect(() => {
    if (!editor) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (visible && e.key === "Escape") { setVisible(false); }
    };

    const handleUpdate = () => {
      if (!editor) return;
      const { $from } = editor.state.selection;
      const lineText = $from.parent.textContent;

      if (lineText.startsWith("/")) {
        setQuery(lineText.slice(1));
        try {
          const coords = editor.view.coordsAtPos(editor.state.selection.from);
          setPos({ top: coords.bottom + window.scrollY + 4, left: coords.left + window.scrollX });
        } catch {}
        setVisible(true);
      } else {
        setVisible(false);
      }
    };

    editor.on("update", handleUpdate);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      editor.off("update", handleUpdate);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [editor, visible]);

  if (!visible || !pos || filtered.length === 0) return null;

  const handleSelect = (type: string) => {
    setVisible(false);
    if (editor) {
      const { $from } = editor.state.selection;
      const start = $from.start();
      editor.chain().focus().deleteRange({ from: start, to: $from.pos }).run();
    }
    onInsertBlock(type);
  };

  return createPortal(
    <div
      className="fixed z-[9999] bg-popover border border-border rounded-xl shadow-xl overflow-hidden w-56 max-h-64 overflow-y-auto"
      style={{ top: pos.top, left: pos.left }}
    >
      <div className="px-2.5 py-1.5 border-b border-border">
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Wstaw blok</p>
      </div>
      {filtered.map(item => (
        <button
          key={item.type}
          type="button"
          onMouseDown={e => { e.preventDefault(); handleSelect(item.type); }}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-muted transition-colors text-left"
        >
          <span className="w-6 h-6 flex items-center justify-center text-xs font-bold text-muted-foreground bg-muted rounded-md flex-shrink-0">{item.icon}</span>
          <span className="font-medium text-foreground">{item.label}</span>
        </button>
      ))}
    </div>,
    document.body
  );
}

interface TiptapEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
  previewMode?: boolean;
  onInsertBlock?: (type: string) => void;
}

export default function TiptapEditor({ value, onChange, placeholder = "Zacznij pisać treść artykułu...", className = "", previewMode = false, onInsertBlock }: TiptapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      ImageExtension,
      LinkExtension.configure({ openOnClick: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      UnderlineExtension,
      Highlight.configure({ multicolor: false }),
      TextStyle,
      Color,
      FontFamily,
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editable: !previewMode,
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [value, editor]);

  useEffect(() => {
    if (editor) {
      editor.setEditable(!previewMode);
    }
  }, [previewMode, editor]);

  return (
    <div className={`tiptap-editor-container rounded-xl border border-border overflow-hidden bg-background ${className}`}>
      {!previewMode && <WysiwygToolbar editor={editor} />}
      {editor && !previewMode && <FloatingBubbleMenu editor={editor} />}
      {editor && !previewMode && onInsertBlock && <SlashCommandMenu editor={editor} onInsertBlock={onInsertBlock} />}
      <EditorContent
        editor={editor}
        className={`article-content prose prose-sm max-w-none p-6 min-h-[320px] focus-within:outline-none [&_.ProseMirror]:outline-none [&_.ProseMirror]:min-h-[280px] ${previewMode ? "pointer-events-none select-text" : ""}`}
      />
    </div>
  );
}
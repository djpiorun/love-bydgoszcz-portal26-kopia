import React, { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import type { ArticleContentBlock, ArticleContentBlockType } from "@/components/admin/article-editor/types/articleEditorTypes";
import { createBlock } from "@/components/admin/article-editor/types/articleEditorTypes";
import BlockRenderer from "@/components/admin/article-editor/blocks/BlockRenderer";
import BlockSettingsPanel from "@/components/admin/article-editor/blocks/BlockSettingsPanel";
import { CONTENT_BLOCKS, CONTENT_BLOCK_GROUPS } from "@/components/admin/article-editor/config/contentBlocks";
import { createPortal } from "react-dom";
import {
  Plus, Trash2, Copy, GripVertical, Settings, Eye, EyeOff,
  ChevronUp, ChevronDown, Search, Clock3, Sparkles, X,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import TiptapEditor from "@/components/admin/article-editor/blocks/TiptapEditor";

interface BlockCanvasProps {
  blocks: ArticleContentBlock[];
  onChange: (blocks: ArticleContentBlock[]) => void;
}

function BlockLibraryModal({
  open,
  onClose,
  onSelect,
  recentTypes,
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
    <div className="fixed inset-0 z-[9999] flex items-start justify-center bg-background/60 backdrop-blur-sm pt-16 px-4" onClick={onClose}>
      <div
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
                .filter(Boolean)
                .map((b) => {
                  const block = b!;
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
                  {groupBlocks.map((b) => {
                    const Icon = b.icon;
                    return (
                      <button
                        key={b.type}
                        type="button"
                        onClick={() => onSelect(b.type as ArticleContentBlockType)}
                        className="flex items-start gap-3 rounded-2xl border border-border bg-card p-3 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
                      >
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${b.color ?? "bg-muted"} text-primary`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-foreground">{b.label}</div>
                          <div className="mt-0.5 text-xs text-muted-foreground leading-relaxed">{b.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function AddBlockButton({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="group flex items-center gap-3 py-1">
      <div className="h-px flex-1 bg-border/50 transition-colors group-hover:bg-primary/30" />
      <button
        type="button"
        onClick={onAdd}
        className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-border bg-background text-muted-foreground transition-all hover:border-primary hover:bg-primary/5 hover:text-primary"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
      <div className="h-px flex-1 bg-border/50 transition-colors group-hover:bg-primary/30" />
    </div>
  );
}

export default function BlockCanvas({ blocks, onChange }: BlockCanvasProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [insertAfterIndex, setInsertAfterIndex] = useState<number | null>(null);
  const [recentTypes, setRecentTypes] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("block_canvas_recent") ?? "[]"); } catch { return []; }
  });

  const selectedBlock = blocks.find((b) => b.id === selectedId) ?? null;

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
    if (direction === "up" && idx > 0) {
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
    } else if (direction === "down" && idx < next.length - 1) {
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
    }
    onChange(next);
  };

  const handleToggleHidden = (id: string) => {
    const block = blocks.find((b) => b.id === id);
    if (!block) return;
    handleUpdateBlock({ ...block, settings: { ...block.settings, hidden: !block.settings?.hidden } } as ArticleContentBlock);
  };

  return (
    <div className="flex gap-0 h-full">
      {/* Main canvas */}
      <div className="flex-1 min-w-0 overflow-y-auto">
        <div className="mx-auto max-w-[720px] px-4 py-6">
          {/* Top add button */}
          <AddBlockButton onAdd={() => handleOpenLibrary(null)} />

          {blocks.length === 0 && (
            <div className="py-16 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl border-2 border-dashed border-border bg-muted/20">
                <Sparkles className="h-7 w-7 text-muted-foreground/50" />
              </div>
              <p className="text-base font-semibold text-foreground">Zacznij budować artykuł</p>
              <p className="mt-1 text-sm text-muted-foreground">Kliknij + aby dodać pierwszy blok treści</p>
              <button
                type="button"
                onClick={() => handleOpenLibrary(null)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                Dodaj blok
              </button>
            </div>
          )}

          <Reorder.Group axis="y" values={blocks} onReorder={onChange} className="space-y-0">
            {blocks.map((block, index) => {
              const isSelected = selectedId === block.id;
              const isHidden = block.settings?.hidden;

              return (
                <Reorder.Item key={block.id} value={block} dragListener={false}>
                  <div className="group relative">
                    <motion.div
                      layout
                      className={`relative rounded-2xl border transition-all duration-150 ${
                        isSelected
                          ? "border-primary/50 shadow-md shadow-primary/10 ring-1 ring-primary/20"
                          : "border-transparent hover:border-border"
                      } ${isHidden ? "opacity-40" : ""}`}
                      onClick={() => setSelectedId(isSelected ? null : block.id)}
                    >
                      {/* Block toolbar (visible on hover/select) */}
                      <div className={`absolute -top-3 right-3 z-10 flex items-center gap-1 rounded-xl border border-border bg-background px-1.5 py-1 shadow-sm transition-all ${
                        isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}>
                        <button
                          type="button"
                          title="Przesuń w górę"
                          onClick={(e) => { e.stopPropagation(); handleMoveBlock(block.id, "up"); }}
                          disabled={index === 0}
                          className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Przesuń w dół"
                          onClick={(e) => { e.stopPropagation(); handleMoveBlock(block.id, "down"); }}
                          disabled={index === blocks.length - 1}
                          className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                        <div className="mx-0.5 h-4 w-px bg-border" />
                        <button
                          type="button"
                          title={isHidden ? "Pokaż blok" : "Ukryj blok"}
                          onClick={(e) => { e.stopPropagation(); handleToggleHidden(block.id); }}
                          className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          {isHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          type="button"
                          title="Duplikuj blok"
                          onClick={(e) => { e.stopPropagation(); handleDuplicateBlock(block.id); }}
                          className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Ustawienia bloku"
                          onClick={(e) => { e.stopPropagation(); setSelectedId(block.id); }}
                          className={`rounded-lg p-1 transition-colors hover:bg-muted ${isSelected ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
                        >
                          <Settings className="h-3.5 w-3.5" />
                        </button>
                        <div className="mx-0.5 h-4 w-px bg-border" />
                        <button
                          type="button"
                          title="Usuń blok"
                          onClick={(e) => { e.stopPropagation(); handleDeleteBlock(block.id); }}
                          className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Block type label */}
                      <div className={`absolute -top-3 left-3 z-10 transition-all ${
                        isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}>
                        <span className="rounded-lg border border-border bg-background px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          {CONTENT_BLOCKS.find((b) => b.type === block.type)?.label ?? block.type}
                        </span>
                      </div>

                      {/* Block content */}
                      <div className="p-4">
                        {block.type === "paragraph" ? (
                          <TiptapEditor
                            value={block.data.html}
                            onChange={(html) => handleUpdateBlock({ ...block, data: { html } })}
                            placeholder="Zacznij pisać..."
                            className="border-0 shadow-none rounded-none [&_.tiptap-editor-shell]:rounded-none [&_.tiptap-editor-shell]:border-0 [&_.tiptap-editor-shell]:shadow-none"
                          />
                        ) : (
                          <BlockRenderer block={block} isSelected={isSelected} />
                        )}
                      </div>
                    </motion.div>

                    {/* Add block between */}
                    <AddBlockButton onAdd={() => handleOpenLibrary(index)} />
                  </div>
                </Reorder.Item>
              );
            })}
          </Reorder.Group>
        </div>
      </div>

      {/* Right settings panel */}
      <AnimatePresence>
        {selectedBlock && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 300, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="shrink-0 overflow-hidden border-l border-border bg-background"
          >
            <div className="flex h-full w-[300px] flex-col">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {CONTENT_BLOCKS.find((b) => b.type === selectedBlock.type)?.label ?? "Blok"}
                  </p>
                  <p className="text-xs text-muted-foreground">Ustawienia bloku</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <BlockSettingsPanel
                  block={selectedBlock}
                  onChange={handleUpdateBlock}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <BlockLibraryModal
        open={libraryOpen}
        onClose={() => { setLibraryOpen(false); setInsertAfterIndex(null); }}
        onSelect={handleAddBlock}
        recentTypes={recentTypes}
      />
    </div>
  );
}

"use client";

import React, { useState } from "react";
import type { PregnancyNote } from "@/types";

export interface PregnancyNotesProps {
  notes: PregnancyNote[];
  onAddNote: (note: Omit<PregnancyNote, "id">) => void;
}

export function PregnancyNotes({ notes, onAddNote }: PregnancyNotesProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    onAddNote({
      title: title.trim() || undefined,
      content: content.trim(),
      date: "Today",
    });

    setTitle("");
    setContent("");
    setIsAdding(false);
  };

  return (
    <div
      className="w-full rounded-2xl p-5 flex flex-col gap-3.5"
      style={{
        background: "var(--surface-card)",
        border: "1px solid var(--border-default)",
        boxShadow: "var(--shadow-card)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="section-label">Personal Notes</p>
        <button
          type="button"
          onClick={() => setIsAdding(!isAdding)}
          className="text-xs font-semibold text-rose-400 hover:text-rose-300 transition cursor-pointer"
        >
          {isAdding ? "Cancel" : "+ Add Note"}
        </button>
      </div>

      {/* Inline Form */}
      {isAdding && (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-2.5 p-3.5 rounded-xl bg-white/5 border border-white/10 animate-fade-in"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (optional, e.g. Questions for OB/GYN)"
            className="px-3 py-1.5 rounded-lg text-xs bg-white/5 border border-white/10 text-white outline-none focus:border-rose-500/50"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your note here..."
            rows={2}
            className="px-3 py-1.5 rounded-lg text-xs bg-white/5 border border-white/10 text-white outline-none focus:border-rose-500/50 resize-none"
            required
          />
          <button
            type="submit"
            className="w-full py-1.5 rounded-lg text-xs font-semibold bg-rose-500 text-white hover:bg-rose-600 transition cursor-pointer"
          >
            Save Note
          </button>
        </form>
      )}

      {/* Notes List */}
      <div className="flex flex-col gap-2">
        {notes.length === 0 ? (
          <p className="text-xs text-white/40 italic">No notes added yet.</p>
        ) : (
          notes.slice(0, 3).map((n) => (
            <div key={n.id} className="p-3 rounded-xl bg-white/5 border border-white/5 text-xs flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">{n.title || "Note"}</span>
                <span className="text-[10px] text-white/40">{n.date}</span>
              </div>
              <p className="text-white/70 text-[11px] leading-relaxed">{n.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
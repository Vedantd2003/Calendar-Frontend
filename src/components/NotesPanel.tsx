'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { useCalendarStore } from '@/store/calendarStore';
import { MonthTheme } from '@/types';
import { sortRangeDates } from '@/utils/calendar';
import { getRandomNoteColor } from '@/utils/colors';

interface NotesPanelProps {
  theme: MonthTheme;
}

export default function NotesPanel({ theme }: NotesPanelProps) {
  const {
    selectedDate,
    dateRange,
    notes,
    rangeNotes,
    notesPanelOpen,
    addNote,
    updateNote,
    deleteNote,
    addRangeNote,
    updateRangeNote,
    deleteRangeNote,
    setNotesPanelOpen,
    selectDate,
  } = useCalendarStore();

  const [newNote, setNewNote] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const hasRange = Boolean(dateRange.start && dateRange.end);
  const isRangeView = hasRange;

  const dateNotes = selectedDate ? notes.filter((note) => note.date === selectedDate) : [];
  const rangeViewNotes = hasRange
    ? (() => {
        const [start, end] = sortRangeDates(dateRange.start!, dateRange.end!);
        return rangeNotes.filter((note) => note.startDate === start && note.endDate === end);
      })()
    : [];

  const displayNotes = isRangeView ? rangeViewNotes : dateNotes;

  useEffect(() => {
    if (notesPanelOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [notesPanelOpen]);

  const getTitle = () => {
    if (isRangeView && hasRange) {
      const [start, end] = sortRangeDates(dateRange.start!, dateRange.end!);
      return `${format(parseISO(start), 'MMM d')} to ${format(parseISO(end), 'MMM d')}`;
    }

    if (selectedDate) {
      return format(parseISO(selectedDate), 'EEEE, MMM d, yyyy');
    }

    return 'Notes';
  };

  const handleAddNote = () => {
    const trimmed = newNote.trim();
    if (!trimmed) return;

    if (isRangeView && hasRange) {
      const [start, end] = sortRangeDates(dateRange.start!, dateRange.end!);
      addRangeNote({
        id: crypto.randomUUID(),
        startDate: start,
        endDate: end,
        content: trimmed,
        color: getRandomNoteColor(),
        createdAt: Date.now(),
      });
    } else if (selectedDate) {
      addNote({
        id: crypto.randomUUID(),
        date: selectedDate,
        content: trimmed,
        color: getRandomNoteColor(),
        createdAt: Date.now(),
      });
    }

    setNewNote('');
  };

  const handleSaveEdit = (id: string) => {
    const trimmed = editContent.trim();
    if (!trimmed) return;

    if (isRangeView) {
      updateRangeNote(id, trimmed);
    } else {
      updateNote(id, trimmed);
    }

    setEditingId(null);
    setEditContent('');
  };

  const handleDelete = (id: string) => {
    if (isRangeView) {
      deleteRangeNote(id);
    } else {
      deleteNote(id);
    }
  };

  const handleClose = () => {
    setNotesPanelOpen(false);
    setEditingId(null);
    setEditContent('');
    selectDate(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddNote();
    }
  };

  return (
    <AnimatePresence>
      {notesPanelOpen && (selectedDate || hasRange) && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          <motion.aside
            className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[82vh] w-full max-w-[780px] flex-col overflow-hidden rounded-t-[28px] md:sticky md:top-6 md:max-h-[calc(100vh-3rem)] md:w-[360px] md:max-w-[360px] md:rounded-[28px]"
            style={{
              background: `linear-gradient(180deg, ${theme.bg}f4, ${theme.bg} 24%, ${theme.bg}ff)`,
              border: `1px solid ${theme.primary}2a`,
              boxShadow: `0 30px 80px -30px ${theme.bg}, inset 0 1px 0 ${theme.primary}1f`,
              backdropFilter: 'blur(18px)',
            }}
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 260 }}
          >
            <div className="flex justify-center pt-3 md:hidden">
              <div className="h-1 w-12 rounded-full bg-white/20" />
            </div>

            <div className="border-b px-4 pb-4 pt-3 md:px-5 md:pt-5" style={{ borderColor: `${theme.primary}20` }}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em]" style={{ color: theme.primary }}>
                    {isRangeView ? 'Range Notes' : 'Day Notes'}
                  </p>
                  <h3 className="mt-1 text-base font-semibold leading-tight md:text-lg" style={{ color: theme.text }}>
                    {getTitle()}
                  </h3>
                  <p className="mt-2 text-xs leading-5" style={{ color: `${theme.text}99` }}>
                    {displayNotes.length} note{displayNotes.length === 1 ? '' : 's'} in this view.
                  </p>
                </div>

                <motion.button
                  onClick={handleClose}
                  className="rounded-full p-2 transition-colors hover:bg-white/10"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.94 }}
                  aria-label="Close notes panel"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={theme.text} strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </motion.button>
              </div>
            </div>

            <div className="custom-scrollbar flex-1 overflow-y-auto px-4 py-4 md:px-5">
              {displayNotes.length === 0 ? (
                <div
                  className="flex min-h-[220px] flex-col items-center justify-center rounded-[24px] border border-dashed px-6 text-center"
                  style={{
                    borderColor: `${theme.primary}28`,
                    background: `linear-gradient(180deg, ${theme.primary}0c, transparent)`,
                  }}
                >
                  <div
                    className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl"
                    style={{ background: `${theme.primary}16`, color: theme.primary }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 5v14" />
                      <path d="M5 12h14" />
                    </svg>
                  </div>
                  <p className="text-sm font-medium" style={{ color: theme.text }}>
                    No notes yet
                  </p>
                  <p className="mt-2 text-sm leading-6" style={{ color: `${theme.text}8c` }}>
                    Add a quick reminder, plan, or idea for this {isRangeView ? 'range' : 'day'}.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence>
                    {displayNotes.map((note) => (
                      <motion.div
                        key={note.id}
                        layout
                        initial={{ opacity: 0, y: 18, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -14, scale: 0.96 }}
                        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                        className="relative overflow-hidden rounded-2xl border p-4"
                        style={{
                          borderColor: `${note.color}33`,
                          background: `linear-gradient(135deg, ${note.color}16, ${theme.bg}66)`,
                        }}
                      >
                        <div
                          className="absolute inset-y-0 left-0 w-1"
                          style={{ background: `linear-gradient(180deg, ${note.color}, ${theme.secondary})` }}
                        />

                        {editingId === note.id ? (
                          <div className="space-y-3 pl-2">
                            <textarea
                              value={editContent}
                              onChange={(e) => setEditContent(e.target.value)}
                              className="min-h-[90px] w-full rounded-2xl border bg-black/10 px-3 py-2 text-sm leading-6 outline-none resize-none"
                              style={{ color: theme.text, borderColor: `${theme.text}18` }}
                              rows={4}
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleSaveEdit(note.id)}
                                className="rounded-xl px-4 py-2 text-xs font-semibold text-white"
                                style={{ background: note.color }}
                              >
                                Save
                              </button>
                              <button
                                onClick={() => {
                                  setEditingId(null);
                                  setEditContent('');
                                }}
                                className="rounded-xl px-4 py-2 text-xs font-semibold"
                                style={{
                                  color: theme.text,
                                  background: `${theme.text}10`,
                                  border: `1px solid ${theme.text}14`,
                                }}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="pl-2">
                            <div className="mb-3 flex items-center justify-between gap-3">
                              <span className="text-[11px] font-semibold uppercase tracking-[0.22em]" style={{ color: note.color }}>
                                Note
                              </span>
                              <span className="text-[11px]" style={{ color: `${theme.text}72` }}>
                                {format(note.createdAt, 'MMM d, p')}
                              </span>
                            </div>
                            <p className="text-sm leading-6" style={{ color: theme.text }}>
                              {note.content}
                            </p>
                            <div className="mt-4 flex gap-2">
                              <button
                                onClick={() => {
                                  setEditingId(note.id);
                                  setEditContent(note.content);
                                }}
                                className="rounded-xl px-3 py-2 text-xs font-medium"
                                style={{
                                  color: theme.text,
                                  background: `${theme.text}0d`,
                                  border: `1px solid ${theme.text}12`,
                                }}
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(note.id)}
                                className="rounded-xl px-3 py-2 text-xs font-medium"
                                style={{
                                  color: '#fda4af',
                                  background: 'rgba(239, 68, 68, 0.08)',
                                  border: '1px solid rgba(248, 113, 113, 0.18)',
                                }}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            <div
              className="safe-bottom border-t p-4 pt-4 md:px-5"
              style={{
                borderColor: `${theme.primary}20`,
                background: `linear-gradient(180deg, ${theme.bg}00, ${theme.bg}f2 24%)`,
              }}
            >
              <div className="mb-2 flex items-center justify-between text-xs" style={{ color: `${theme.text}88` }}>
                <span>{isRangeView ? 'Shared note for the selected range' : 'Quick note for this day'}</span>
                <span>Enter to save</span>
              </div>

              <div
                className="flex items-end gap-2 rounded-[22px] p-2"
                style={{
                  background: `linear-gradient(135deg, ${theme.primary}12, ${theme.secondary}0a)`,
                  border: `1px solid ${theme.primary}22`,
                }}
              >
                <textarea
                  ref={inputRef}
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={isRangeView ? 'Add plan details, reminders, or checklist items...' : 'Write a reminder, task, or thought...'}
                  className="min-h-[88px] flex-1 bg-transparent px-3 py-2 text-sm leading-6 outline-none resize-none placeholder:opacity-40"
                  style={{ color: theme.text }}
                  rows={3}
                />

                <motion.button
                  onClick={handleAddNote}
                  disabled={!newNote.trim()}
                  className="rounded-2xl px-4 py-3 text-sm font-semibold text-white transition-opacity disabled:opacity-30"
                  style={{
                    background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                  }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  Save
                </motion.button>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

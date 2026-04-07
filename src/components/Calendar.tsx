'use client';

import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useCalendarStore } from '@/store/calendarStore';
import { getMonthTheme } from '@/data/monthThemes';
import { useSwipe } from '@/hooks/useSwipe';
import HeroImage from './HeroImage';
import MonthNavigation from './MonthNavigation';
import CalendarGrid from './CalendarGrid';
import RangeHighlighter from './RangeHighlighter';
import NotesPanel from './NotesPanel';
import SmartSuggestion from './SmartSuggestion';

export default function Calendar() {
  const { currentMonth, currentYear, nextMonth, prevMonth, loadFromStorage } =
    useCalendarStore();

  const theme = getMonthTheme(currentMonth);
  const swipeHandlers = useSwipe(nextMonth, prevMonth);

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  return (
    <motion.div
      className="min-h-screen w-full px-2 py-3 md:px-6 md:py-8 transition-colors duration-700"
      style={{ backgroundColor: theme.bg }}
      {...swipeHandlers}
    >
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute left-[-10%] top-[-10%] h-[600px] w-[600px] rounded-full blur-[150px] opacity-20"
          style={{ background: theme.primary }}
          animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full blur-[130px] opacity-15"
          style={{ background: theme.secondary }}
          animate={{ x: [0, -40, 0], y: [0, -40, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-4 md:flex-row md:items-start md:gap-6">
        <motion.div
          className="min-w-0 flex-1 overflow-hidden rounded-[28px]"
          style={{
            background: `linear-gradient(180deg, ${theme.bg}00, ${theme.bg}bb 30%)`,
            boxShadow: `
              0 0 0 1px ${theme.primary}15,
              0 4px 6px -1px ${theme.bg}66,
              0 20px 60px -15px ${theme.primary}22,
              inset 0 1px 0 ${theme.primary}11
            `,
            backdropFilter: 'blur(20px)',
          }}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <HeroImage theme={theme} month={currentMonth} year={currentYear} />

          <div className="px-3 pb-5 md:px-6 md:pb-6">
            <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
              <MonthNavigation theme={theme} />
              <RangeHighlighter theme={theme} />
            </div>

            <SmartSuggestion theme={theme} />

            <div className="mt-4">
              <CalendarGrid theme={theme} />
            </div>

            <div
              className="mt-4 flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between"
              style={{ color: `${theme.text}66` }}
            >
              <span>Click a date to add notes</span>
              <span>Use range mode for multi-day plans</span>
            </div>
          </div>
        </motion.div>

        <div className="hidden shrink-0 md:block">
          <NotesPanel theme={theme} />
        </div>

        <div className="md:hidden">
          <NotesPanel theme={theme} />
        </div>
      </div>
    </motion.div>
  );
}

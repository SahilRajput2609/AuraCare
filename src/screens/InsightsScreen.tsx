import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Download,
  Flame,
  Image as ImageIcon,
  LineChart,
  Loader2,
  Plus,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { JournalEntry, MoodEntry, MoodType } from '../types/auracare';
import { downloadInsightsReport } from '../utils/exportInsightsReport';

interface InsightsScreenProps {
  moods: MoodEntry[];
  journalEntries: JournalEntry[];
  streakDays: number;
  showJournalOnly?: boolean;
  onOpenJournal: () => void;
  onBackFromJournal: () => void;
  onAddJournalEntry: (payload: { title: string; content: string; mood: MoodType }) => void;
  onReportDownloaded?: (format: 'pdf' | 'png') => void;
}

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface TrendPoint {
  dateKey: string;
  label: string;
  fullDate: string;
  score: number | null;
  mood: MoodType | null;
  checkIns: number;
}

const MoodTrendTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ payload: TrendPoint }>;
}> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0]?.payload;
  if (!pt || pt.score === null) return null;

  return (
    <div className="rounded-2xl border border-[#DDD6FE] bg-white px-3.5 py-2.5 shadow-lg">
      <p className="text-[11px] font-medium text-gray-500">{pt.fullDate}</p>
      <div className="mt-1 flex items-center gap-2">
        <span className="font-display text-sm font-bold text-[#1E1B4B] tabular-nums">
          {pt.score}/100
        </span>
        <span className="text-xs font-semibold text-[#7C3AED]">
          · {pt.mood}
        </span>
      </div>
      {pt.checkIns > 1 && (
        <p className="mt-0.5 text-[10px] text-gray-400 tabular-nums">
          Avg of {pt.checkIns} check-ins
        </p>
      )}
    </div>
  );
};

export const InsightsScreen: React.FC<InsightsScreenProps> = ({
  moods,
  journalEntries,
  streakDays,
  showJournalOnly = false,
  onOpenJournal,
  onBackFromJournal,
  onAddJournalEntry,
  onReportDownloaded,
}) => {
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(6);
  const [downloadingFormat, setDownloadingFormat] = useState<'pdf' | 'png' | null>(null);
  const [jTitle, setJTitle] = useState('');
  const [jContent, setJContent] = useState('');
  const [jMood, setJMood] = useState<MoodType>('Calm');

  const chartData = useMemo(() => {
    const lastSeven = moods.slice(-7);
    return WEEK_DAYS.map((day, idx) => {
      const entry = lastSeven[idx];
      return {
        day,
        score: entry ? entry.score : 50 + ((idx * 11) % 35),
        mood: entry ? entry.mood : 'Calm',
      };
    });
  }, [moods]);

  const { thirtyDayTrend, thirtyDayAvg, thirtyDayCheckIns } = useMemo(() => {
    const byDay = new Map<string, MoodEntry[]>();
    for (const entry of moods) {
      const d = new Date(entry.createdAt);
      if (Number.isNaN(d.getTime())) continue;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const list = byDay.get(key) ?? [];
      list.push(entry);
      byDay.set(key, list);
    }

    const points: TrendPoint[] = [];
    let scoreSum = 0;
    let loggedDays = 0;
    let totalCheckIns = 0;

    for (let offset = 29; offset >= 0; offset--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - offset);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const dayEntries = byDay.get(key) ?? [];

      const avgDayScore =
        dayEntries.length > 0
          ? Math.round(
              dayEntries.reduce((acc, item) => acc + item.score, 0) /
                dayEntries.length
            )
          : null;
      const latestMood =
        dayEntries.length > 0 ? dayEntries[dayEntries.length - 1].mood : null;

      if (avgDayScore !== null) {
        scoreSum += avgDayScore;
        loggedDays += 1;
        totalCheckIns += dayEntries.length;
      }

      points.push({
        dateKey: key,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        fullDate: d.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        }),
        score: avgDayScore,
        mood: latestMood,
        checkIns: dayEntries.length,
      });
    }

    return {
      thirtyDayTrend: points,
      thirtyDayAvg: loggedDays > 0 ? Math.round(scoreSum / loggedDays) : 70,
      thirtyDayCheckIns: totalCheckIns,
    };
  }, [moods]);

  const dominantMood = useMemo(() => {
    if (moods.length === 0) return 'Calm';
    const counts = new Map<MoodType, number>();
    for (const m of moods) counts.set(m.mood, (counts.get(m.mood) ?? 0) + 1);
    let top: MoodType = moods[moods.length - 1].mood;
    let max = 0;
    counts.forEach((count, mood) => {
      if (count >= max) {
        max = count;
        top = mood;
      }
    });
    return top;
  }, [moods]);

  const handleSaveJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jTitle.trim() || !jContent.trim()) return;
    onAddJournalEntry({
      title: jTitle.trim(),
      content: jContent.trim(),
      mood: jMood,
    });
    setJTitle('');
    setJContent('');
  };

  const handleDownloadReport = async (format: 'pdf' | 'png') => {
    setDownloadingFormat(format);
    try {
      await downloadInsightsReport(
        {
          dominantMood,
          totalCheckIns: moods.length,
          streakDays,
          chartData,
          moods,
          journalEntries,
        },
        format
      );
      onReportDownloaded?.(format);
    } finally {
      setDownloadingFormat(null);
    }
  };

  if (showJournalOnly) {
    return (
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackFromJournal}
            aria-label="Back to Insights"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#7C3AED] shadow-xs border border-[#EDE9FE] hover:bg-[#EDE9FE]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">My Journal</h2>
            <p className="text-xs text-gray-500">Private — only you can read your entries</p>
          </div>
        </div>

        <form
          onSubmit={handleSaveJournal}
          className="rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#1E1B4B]">New Reflection</span>
            <select
              value={jMood}
              onChange={(e) => setJMood(e.target.value as MoodType)}
              aria-label="Journal mood"
              className="rounded-full bg-[#EDE9FE] px-3 py-1.5 text-xs font-semibold text-[#7C3AED] focus:outline-none"
            >
              {(['Happy', 'Calm', 'Neutral', 'Stressed', 'Sad', 'Overwhelmed'] as MoodType[]).map(
                (m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                )
              )}
            </select>
          </div>
          <input
            type="text"
            value={jTitle}
            onChange={(e) => setJTitle(e.target.value)}
            placeholder="Entry title..."
            className="w-full min-h-[44px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-4 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
          />
          <textarea
            rows={4}
            value={jContent}
            onChange={(e) => setJContent(e.target.value)}
            placeholder="What helped you today? What is weighing on you?"
            className="w-full resize-none rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 p-4 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={!jTitle.trim() || !jContent.trim()}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-45"
          >
            <Plus className="h-4 w-4" />
            <span>Save Entry</span>
          </button>
        </form>

        <div className="space-y-3">
          {journalEntries.map((entry) => (
            <article
              key={entry.id}
              className="rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE]"
            >
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span className="font-semibold text-[#7C3AED]">{entry.mood}</span>
                <span className="tabular-nums">
                  {new Date(entry.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
              <h3 className="mt-1.5 font-display text-base font-semibold text-[#1E1B4B]">
                {entry.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-gray-600">{entry.content}</p>
            </article>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">Insights</h2>
          <p className="mt-1 text-sm text-gray-500">Private — only you can see this</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={downloadingFormat !== null}
            onClick={() => handleDownloadReport('pdf')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#6D28D9] transition-all active:scale-95 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {downloadingFormat === 'pdf' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>Download Report</span>
          </button>
          <button
            type="button"
            disabled={downloadingFormat !== null}
            onClick={() => handleDownloadReport('png')}
            aria-label="Download report as image"
            title="Download as PNG image"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#EDE9FE] px-3.5 py-2 text-xs font-semibold text-[#7C3AED] hover:bg-[#DDD6FE] transition-all active:scale-95 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {downloadingFormat === 'png' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImageIcon className="h-4 w-4" />
            )}
            <span>PNG</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7C3AED]">
            <LineChart className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-[#1E1B4B]">
              This week: Mostly {dominantMood}
            </h3>
            <p className="mt-0.5 text-sm text-gray-500 tabular-nums">
              {moods.length} check-ins logged
            </p>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7C3AED]">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-[#1E1B4B] tabular-nums">
              {streakDays}-day streak
            </h3>
            <p className="mt-0.5 text-sm text-gray-500">
              You checked in consistently
            </p>
          </div>
        </div>
      </div>

      <section className="rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="font-display text-base font-semibold text-[#1E1B4B]">
              30-Day Emotional Wellbeing Trend
            </h3>
            <p className="text-xs text-gray-500 tabular-nums">
              {thirtyDayCheckIns} check-ins in the past 30 days
            </p>
          </div>
          <div className="text-right tabular-nums">
            <span className="text-xs font-semibold text-[#7C3AED]">
              30-day avg: {thirtyDayAvg}/100
            </span>
          </div>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={thirtyDayTrend}
              margin={{ top: 8, right: 8, left: -22, bottom: 0 }}
            >
              <defs>
                <linearGradient id="auraMoodGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.26} />
                  <stop offset="95%" stopColor="#EDE9FE" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#EDE9FE" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#6B7280', fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: '#EDE9FE' }}
                interval={6}
              />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                tick={{ fill: '#6B7280', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<MoodTrendTooltip />} />
              <ReferenceLine
                y={thirtyDayAvg}
                stroke="#A78BFA"
                strokeDasharray="4 4"
              />
              <Area
                type="monotone"
                dataKey="score"
                connectNulls
                stroke="#7C3AED"
                strokeWidth={2.5}
                fill="url(#auraMoodGradient)"
                dot={{ r: 3.5, fill: '#7C3AED', stroke: '#FFFFFF', strokeWidth: 2 }}
                activeDot={{ r: 5.5, fill: '#7C3AED', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-base font-semibold text-[#1E1B4B]">
            Mood this week
          </h3>
          <span className="text-xs font-semibold text-[#7C3AED] tabular-nums">
            {chartData[selectedDayIdx]?.day}: {chartData[selectedDayIdx]?.mood}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4">
          {chartData.map((bar, idx) => {
            const active = selectedDayIdx === idx;
            return (
              <button
                key={bar.day}
                type="button"
                onClick={() => setSelectedDayIdx(idx)}
                className="flex flex-col items-center justify-end h-full group focus:outline-none"
              >
                <motion.div
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.4, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  style={{ height: `${Math.max(24, bar.score)}%`, originY: 1 }}
                  className={`w-7 sm:w-9 rounded-xl transition-colors ${
                    active ? 'bg-[#7C3AED]' : 'bg-[#DDD6FE] group-hover:bg-[#C4B5FD]'
                  }`}
                />
                <span
                  className={`mt-2.5 text-xs font-medium ${
                    active ? 'text-[#7C3AED] font-semibold' : 'text-gray-500'
                  }`}
                >
                  {bar.day}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <motion.button
        type="button"
        whileTap={{ scale: 0.985 }}
        onClick={onOpenJournal}
        className="w-full text-left rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] hover:border-[#C4B5FD] transition-all flex items-center gap-4 min-h-[76px]"
      >
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7C3AED]">
          <BookOpen className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base font-semibold text-[#1E1B4B]">My Journal</h3>
          <p className="mt-0.5 text-sm text-gray-500 tabular-nums">
            {journalEntries.length} private entries saved
          </p>
        </div>
        <ChevronRight className="h-5 w-5 text-gray-400 shrink-0" />
      </motion.button>
    </div>
  );
};

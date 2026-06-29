import { useState, useEffect, useCallback } from "react";
import Head from "next/head";
import { LectureEvent, CreateEventInput } from "@/types/event";
import EventModal from "@/components/EventModal";
import MonthGroup from "@/components/MonthGroup";
import { parseISO, format, startOfMonth, endOfMonth, addMonths, subMonths } from "date-fns";
import { ko } from "date-fns/locale";

const APP_TITLE = process.env.NEXT_PUBLIC_APP_TITLE ?? "강의 일정 관리";

function groupByMonth(events: LectureEvent[]): [string, LectureEvent[]][] {
  const map = new Map<string, LectureEvent[]>();
  for (const ev of events) {
    try {
      const key = ev.startDateTime.slice(0, 7); // "YYYY-MM"
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(ev);
    } catch {}
  }
  return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
}

export default function Home() {
  const [events, setEvents] = useState<LectureEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<LectureEvent | null | undefined>(undefined);
  const [search, setSearch] = useState("");
  const [refMonth, setRefMonth] = useState(() => new Date());

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const timeMin = startOfMonth(subMonths(refMonth, 1)).toISOString();
      const timeMax = endOfMonth(addMonths(refMonth, 5)).toISOString();
      const res = await fetch(
        `/api/events?timeMin=${encodeURIComponent(timeMin)}&timeMax=${encodeURIComponent(timeMax)}`
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "불러오기 실패");
      setEvents(json.data ?? []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [refMonth]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const filtered = events.filter((ev) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      ev.title.toLowerCase().includes(q) ||
      ev.description.toLowerCase().includes(q) ||
      ev.location.toLowerCase().includes(q)
    );
  });

  const grouped = groupByMonth(filtered);

  async function handleSave(data: CreateEventInput) {
    if (selectedEvent) {
      const res = await fetch(`/api/events/${selectedEvent.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "수정 실패");
    } else {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "추가 실패");
    }
    await fetchEvents();
  }

  async function handleDelete() {
    if (!selectedEvent) return;
    const res = await fetch(`/api/events/${selectedEvent.id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? "삭제 실패");
    await fetchEvents();
  }

  const rangeLabel = `${format(subMonths(refMonth, 1), "yyyy.M", { locale: ko })} – ${format(addMonths(refMonth, 5), "yyyy.M", { locale: ko })}`;

  return (
    <>
      <Head>
        <title>{APP_TITLE}</title>
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl">📚</span>
              <h1 className="text-lg font-bold text-gray-900">{APP_TITLE}</h1>
            </div>
            <button
              onClick={() => setSelectedEvent(null)}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              새 일정
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-6">
          {/* Controls */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setRefMonth((m) => subMonths(m, 1))}
                className="rounded-lg border border-gray-300 p-1.5 hover:bg-gray-100"
                title="이전"
              >
                <svg className="h-4 w-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <span className="min-w-[160px] text-center text-sm font-medium text-gray-700">
                {rangeLabel}
              </span>
              <button
                onClick={() => setRefMonth((m) => addMonths(m, 1))}
                className="rounded-lg border border-gray-300 p-1.5 hover:bg-gray-100"
                title="다음"
              >
                <svg className="h-4 w-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <button
                onClick={() => setRefMonth(new Date())}
                className="rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100"
              >
                오늘
              </button>
            </div>

            <div className="relative">
              <svg
                className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                fill="none" viewBox="0 0 24 24" stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="제목, 장소, 설명 검색..."
                className="w-full rounded-lg border border-gray-300 py-1.5 pl-8 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:w-56"
              />
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="flex items-center justify-center py-20 text-gray-400">
              <svg className="mr-2 h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              불러오는 중...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
              <p className="text-sm font-medium text-red-600">{error}</p>
              <p className="mt-1 text-xs text-red-400">
                .env.local 파일의 구글 캘린더 설정을 확인해 주세요.
              </p>
              <button
                onClick={fetchEvents}
                className="mt-3 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
              >
                다시 시도
              </button>
            </div>
          ) : grouped.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <span className="text-5xl">📅</span>
              <p className="mt-3 text-sm font-medium">
                {search ? "검색 결과가 없습니다." : "이 기간에 강의 일정이 없습니다."}
              </p>
              {!search && (
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  첫 일정 추가하기
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              {grouped.map(([month, evs]) => (
                <MonthGroup
                  key={month}
                  month={month}
                  events={evs}
                  onEventClick={(ev) => setSelectedEvent(ev)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Modal */}
      {selectedEvent !== undefined && (
        <EventModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(undefined)}
          onSave={handleSave}
          onDelete={selectedEvent ? handleDelete : undefined}
        />
      )}
    </>
  );
}

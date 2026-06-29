import { LectureEvent } from "@/types/event";
import { format, parseISO, isSameDay } from "date-fns";
import { ko } from "date-fns/locale";

interface Props {
  event: LectureEvent;
  onClick: () => void;
}

function formatRange(start: string, end: string, isAllDay: boolean): string {
  try {
    const s = parseISO(start);
    const e = parseISO(end);
    if (isAllDay) {
      if (isSameDay(s, e)) return format(s, "M월 d일 (EEE)", { locale: ko });
      return `${format(s, "M월 d일", { locale: ko })} – ${format(e, "M월 d일 (EEE)", { locale: ko })}`;
    }
    const timeStr = `${format(s, "HH:mm")} – ${format(e, "HH:mm")}`;
    if (isSameDay(s, e)) {
      return `${format(s, "M월 d일 (EEE)", { locale: ko })}  ${timeStr}`;
    }
    return `${format(s, "M/d HH:mm")} – ${format(e, "M/d HH:mm")}`;
  } catch {
    return start;
  }
}

const DAY_COLORS = [
  "bg-blue-100 text-blue-800",
  "bg-purple-100 text-purple-800",
  "bg-green-100 text-green-800",
  "bg-orange-100 text-orange-800",
  "bg-pink-100 text-pink-800",
  "bg-teal-100 text-teal-800",
  "bg-indigo-100 text-indigo-800",
];

function dayColor(iso: string): string {
  try {
    const d = parseISO(iso).getDay();
    return DAY_COLORS[d] ?? DAY_COLORS[0];
  } catch {
    return DAY_COLORS[0];
  }
}

export default function EventCard({ event, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm transition hover:border-blue-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-gray-900 leading-snug">{event.title}</h3>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${dayColor(event.startDateTime)}`}
        >
          {event.isAllDay ? "종일" : format(parseISO(event.startDateTime), "EEE", { locale: ko })}
        </span>
      </div>

      <p className="mt-1 text-sm text-blue-600 font-medium">
        {formatRange(event.startDateTime, event.endDateTime, event.isAllDay)}
      </p>

      {event.location && (
        <p className="mt-1.5 flex items-center gap-1 text-xs text-gray-500">
          <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="truncate">{event.location}</span>
        </p>
      )}

      {event.description && (
        <p className="mt-1.5 line-clamp-2 text-xs text-gray-500">{event.description}</p>
      )}
    </button>
  );
}

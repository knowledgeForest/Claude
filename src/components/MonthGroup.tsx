import { LectureEvent } from "@/types/event";
import EventCard from "./EventCard";
import { parseISO, format } from "date-fns";
import { ko } from "date-fns/locale";

interface Props {
  month: string; // "2024-09"
  events: LectureEvent[];
  onEventClick: (event: LectureEvent) => void;
}

export default function MonthGroup({ month, events, onEventClick }: Props) {
  const label = format(parseISO(`${month}-01`), "yyyy년 M월", { locale: ko });

  return (
    <section>
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-400">
        {label}
        <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-600">
          {events.length}
        </span>
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((ev) => (
          <EventCard key={ev.id} event={ev} onClick={() => onEventClick(ev)} />
        ))}
      </div>
    </section>
  );
}

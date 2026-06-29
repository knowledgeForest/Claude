import { google } from "googleapis";
import { LectureEvent, CreateEventInput, UpdateEventInput } from "@/types/event";

function getCalendarClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  const calendarId = process.env.GOOGLE_CALENDAR_ID;

  if (!email || !key || !calendarId) {
    throw new Error(
      "Missing required environment variables: GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY, GOOGLE_CALENDAR_ID"
    );
  }

  const auth = new google.auth.GoogleAuth({
    credentials: { client_email: email, private_key: key },
    scopes: ["https://www.googleapis.com/auth/calendar"],
  });

  return { calendar: google.calendar({ version: "v3", auth }), calendarId };
}

function toEventResource(input: CreateEventInput) {
  if (input.isAllDay) {
    return {
      summary: input.title,
      description: input.description ?? "",
      location: input.location ?? "",
      start: { date: input.startDateTime.split("T")[0] },
      end: { date: input.endDateTime.split("T")[0] },
    };
  }
  return {
    summary: input.title,
    description: input.description ?? "",
    location: input.location ?? "",
    start: { dateTime: input.startDateTime, timeZone: "Asia/Seoul" },
    end: { dateTime: input.endDateTime, timeZone: "Asia/Seoul" },
  };
}

function fromGoogleEvent(event: any): LectureEvent {
  const isAllDay = !!event.start?.date;
  return {
    id: event.id,
    title: event.summary ?? "(제목 없음)",
    description: event.description ?? "",
    location: event.location ?? "",
    startDateTime: event.start?.dateTime ?? event.start?.date ?? "",
    endDateTime: event.end?.dateTime ?? event.end?.date ?? "",
    isAllDay,
    htmlLink: event.htmlLink,
    colorId: event.colorId,
  };
}

export async function listEvents(
  timeMin?: string,
  timeMax?: string
): Promise<LectureEvent[]> {
  const { calendar, calendarId } = getCalendarClient();

  const now = new Date();
  const defaultMin = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
  const defaultMax = new Date(now.getFullYear(), now.getMonth() + 6, 0).toISOString();

  const res = await calendar.events.list({
    calendarId,
    timeMin: timeMin ?? defaultMin,
    timeMax: timeMax ?? defaultMax,
    singleEvents: true,
    orderBy: "startTime",
    maxResults: 250,
  });

  return (res.data.items ?? []).map(fromGoogleEvent);
}

export async function getEvent(eventId: string): Promise<LectureEvent> {
  const { calendar, calendarId } = getCalendarClient();
  const res = await calendar.events.get({ calendarId, eventId });
  return fromGoogleEvent(res.data);
}

export async function createEvent(input: CreateEventInput): Promise<LectureEvent> {
  const { calendar, calendarId } = getCalendarClient();
  const res = await calendar.events.insert({
    calendarId,
    requestBody: toEventResource(input),
  });
  return fromGoogleEvent(res.data);
}

export async function updateEvent(
  eventId: string,
  input: UpdateEventInput
): Promise<LectureEvent> {
  const { calendar, calendarId } = getCalendarClient();
  const existing = await calendar.events.get({ calendarId, eventId });
  const merged = {
    title: input.title ?? existing.data.summary ?? "",
    description: input.description ?? existing.data.description ?? "",
    location: input.location ?? existing.data.location ?? "",
    startDateTime:
      input.startDateTime ??
      existing.data.start?.dateTime ??
      existing.data.start?.date ??
      "",
    endDateTime:
      input.endDateTime ??
      existing.data.end?.dateTime ??
      existing.data.end?.date ??
      "",
    isAllDay: input.isAllDay ?? !!existing.data.start?.date,
  };
  const res = await calendar.events.update({
    calendarId,
    eventId,
    requestBody: toEventResource(merged),
  });
  return fromGoogleEvent(res.data);
}

export async function deleteEvent(eventId: string): Promise<void> {
  const { calendar, calendarId } = getCalendarClient();
  await calendar.events.delete({ calendarId, eventId });
}

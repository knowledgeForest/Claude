import type { NextApiRequest, NextApiResponse } from "next";
import { listEvents, createEvent } from "@/lib/googleCalendar";
import { ApiResponse, LectureEvent } from "@/types/event";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<LectureEvent | LectureEvent[]>>
) {
  try {
    if (req.method === "GET") {
      const { timeMin, timeMax } = req.query as Record<string, string>;
      const events = await listEvents(timeMin, timeMax);
      return res.status(200).json({ data: events });
    }

    if (req.method === "POST") {
      const event = await createEvent(req.body);
      return res.status(201).json({ data: event });
    }

    res.setHeader("Allow", ["GET", "POST"]);
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: err.message ?? "Internal server error" });
  }
}

import type { NextApiRequest, NextApiResponse } from "next";
import { getEvent, updateEvent, deleteEvent } from "@/lib/googleCalendar";
import { ApiResponse, LectureEvent } from "@/types/event";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<LectureEvent | null>>
) {
  const { id } = req.query as { id: string };

  try {
    if (req.method === "GET") {
      const event = await getEvent(id);
      return res.status(200).json({ data: event });
    }

    if (req.method === "PUT") {
      const event = await updateEvent(id, req.body);
      return res.status(200).json({ data: event });
    }

    if (req.method === "DELETE") {
      await deleteEvent(id);
      return res.status(200).json({ data: null });
    }

    res.setHeader("Allow", ["GET", "PUT", "DELETE"]);
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: err.message ?? "Internal server error" });
  }
}

export interface LectureEvent {
  id: string;
  title: string;
  description: string;
  location: string;
  startDateTime: string;   // ISO 8601
  endDateTime: string;     // ISO 8601
  isAllDay: boolean;
  htmlLink?: string;
  colorId?: string;
}

export interface CreateEventInput {
  title: string;
  description?: string;
  location?: string;
  startDateTime: string;
  endDateTime: string;
  isAllDay?: boolean;
}

export interface UpdateEventInput extends Partial<CreateEventInput> {}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

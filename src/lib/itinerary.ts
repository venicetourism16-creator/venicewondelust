import type { Json } from "@/types/database.types";

export type ItineraryDay = {
  day: number;
  title: string;
  description: string;
};

export function parseItinerary(value: Json): ItineraryDay[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const days: ItineraryDay[] = [];

  value.forEach((entry, index) => {
    if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
      return;
    }

    const record = entry as { [key: string]: Json | undefined };
    const title = typeof record.title === "string" ? record.title : "";
    const description = typeof record.description === "string" ? record.description : "";
    const dayNumber =
      typeof record.day === "number"
        ? record.day
        : typeof record.day === "string"
          ? Number(record.day)
          : index + 1;

    if (title.length === 0 && description.length === 0) {
      return;
    }

    days.push({
      day: Number.isFinite(dayNumber) ? dayNumber : index + 1,
      title,
      description,
    });
  });

  return days;
}

import { addDays, format, startOfDay } from "date-fns";

/** Wednesday's meeting stays selected on Wednesday; afterward open the next one. */
export function selectedMeetingWindow(today: Date, weekOffset = 0) {
  const daysUntilWednesday = (3 - today.getDay() + 7) % 7;
  const wednesday = addDays(startOfDay(today), daysUntilWednesday + weekOffset * 7);
  return {
    meetingDate: format(wednesday, "yyyy-MM-dd"),
    endDate: format(addDays(wednesday, 6), "yyyy-MM-dd"),
  };
}
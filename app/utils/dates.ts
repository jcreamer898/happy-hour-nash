import { daysOfWeek, type DayOfWeek } from "~/utils/types";

export const getDayOfWeek = (date = new Date()): DayOfWeek =>
  daysOfWeek[(date.getDay() + 6) % 7];

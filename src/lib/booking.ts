export const appointmentWindows = [
  "10:00 AM – 11:00 AM",
  "11:30 AM – 12:30 PM",
  "2:00 PM – 3:00 PM",
  "3:30 PM – 4:30 PM",
  "5:00 PM – 6:00 PM",
] as const;

export const undecidedService = "Not sure yet";

export function firstAppointmentDate(now = new Date()) {
  const tomorrow = new Date(now.getTime() + 86_400_000);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(tomorrow);
  return ["year", "month", "day"].map((part) => parts.find(({ type }) => type === part)?.value).join("-");
}

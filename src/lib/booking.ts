export const appointmentWindows = [
  "10:00 AM – 11:00 AM",
  "11:30 AM – 12:30 PM",
  "2:00 PM – 3:00 PM",
  "3:30 PM – 4:30 PM",
  "5:00 PM – 6:00 PM",
] as const;

export const undecidedService = "Not sure yet";

const istIsoFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const istLabelFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  weekday: "short",
  day: "numeric",
  month: "short",
});

function formatIstIso(date: Date) {
  const parts = istIsoFormatter.formatToParts(date);
  return ["year", "month", "day"].map((part) => parts.find(({ type }) => type === part)?.value).join("-");
}

export function firstAppointmentDate(now = new Date()) {
  const tomorrow = new Date(now.getTime() + 86_400_000);
  return formatIstIso(tomorrow);
}

export function nextAppointmentDates(count = 6, now = new Date()): { iso: string; label: string }[] {
  const result: { iso: string; label: string }[] = [];
  let offsetDays = 1;
  while (result.length < count && offsetDays < 21) {
    const candidate = new Date(now.getTime() + offsetDays * 86_400_000);
    const weekday = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", weekday: "short" }).format(candidate);
    if (weekday !== "Sun") {
      result.push({
        iso: formatIstIso(candidate),
        label: istLabelFormatter.format(candidate).replace(",", ""),
      });
    }
    offsetDays += 1;
  }
  return result;
}

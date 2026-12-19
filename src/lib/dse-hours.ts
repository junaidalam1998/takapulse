const DHAKA = "Asia/Dhaka";

interface DhakaClock {
  weekday: string;
  minutes: number;
}

function dhakaClock(now: Date): DhakaClock {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: DHAKA,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const weekday = parts.find((part) => part.type === "weekday")?.value ?? "";
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? "0");
  return { weekday, minutes: hour * 60 + minute };
}

export function isDseMarketOpen(now: Date): boolean {
  const { weekday, minutes } = dhakaClock(now);
  const tradingDay =
    weekday === "Sun" ||
    weekday === "Mon" ||
    weekday === "Tue" ||
    weekday === "Wed" ||
    weekday === "Thu";
  return tradingDay && minutes >= 10 * 60 && minutes <= 14 * 60 + 30;
}

export function dhakaDateIso(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: DHAKA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function isFeedStale(
  updatedAt: string | null,
  now: Date,
  maxAgeMs = 15 * 60 * 1000,
): boolean {
  if (!updatedAt) {
    return true;
  }
  const stamped = Date.parse(updatedAt);
  if (!Number.isFinite(stamped)) {
    return true;
  }
  return now.getTime() - stamped > maxAgeMs;
}

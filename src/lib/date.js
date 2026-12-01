export function dhakaYear(date = new Date()) {
  const year = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
  })
    .formatToParts(date)
    .find((part) => part.type === "year").value;

  return Number(year);
}

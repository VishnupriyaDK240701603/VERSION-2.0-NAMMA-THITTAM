/**
 * Formatting utilities — Indian number format, date, etc.
 */

/** Format number in Indian ₹ style: ₹1,20,000 */
export function formatIndianCurrency(num: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
}

/** Format number with Indian grouping: 1,20,000 */
export function formatIndianNumber(num: number): string {
  return new Intl.NumberFormat("en-IN").format(num);
}

/** Format date for display */
export function formatDate(iso: string, lang: "en" | "ta" = "en"): string {
  const d = new Date(iso);
  return d.toLocaleDateString(lang === "ta" ? "ta-IN" : "en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** Relative time: "2 days ago" / "2 நாட்களுக்கு முன்" */
export function timeAgo(iso: string, lang: "en" | "ta" = "en"): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (lang === "ta") {
    if (mins < 1) return "இப்போது";
    if (mins < 60) return `${mins} நிமிடங்களுக்கு முன்`;
    if (hrs < 24) return `${hrs} மணி நேரத்திற்கு முன்`;
    if (days < 7) return `${days} நாட்களுக்கு முன்`;
    return formatDate(iso, "ta");
  }
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatDate(iso, "en");
}

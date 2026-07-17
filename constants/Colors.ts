/**
 * Constants — Color Palette
 *
 * Design tokens for Namma Thittam.
 * Rural-friendly: high contrast, warm, trustworthy.
 */

export const Colors = {
  // Primary brand palette
  primary: "#1B5E20",       // Tamil Nadu green
  primaryLight: "#4CAF50",
  primaryDark: "#0D3B0E",
  primaryBg: "#E8F5E9",     // Light green background

  // Accent
  accent: "#FF8F00",        // Warm amber
  accentLight: "#FFA726",

  // Backgrounds
  background: "#F5F5F5",
  surface: "#FFFFFF",
  card: "#FFFFFF",

  // Text
  textPrimary: "#212121",
  textSecondary: "#757575",
  textInverse: "#FFFFFF",

  // Status
  success: "#2E7D32",
  warning: "#F57F17",
  error: "#C62828",
  info: "#0277BD",

  // Application status badges
  statusApplied: "#1565C0",
  statusPending: "#EF6C00",
  statusApproved: "#2E7D32",
  statusRejected: "#C62828",

  // Borders & dividers
  border: "#E0E0E0",
  divider: "#EEEEEE",

  // Skeleton loader
  skeletonBase: "#E0E0E0",
  skeletonHighlight: "#F5F5F5",

  // Scheme badges
  stateBadge: "#1B5E20",
  centralBadge: "#1565C0",

  // Disabled state
  disabled: "#BDBDBD",
  overlay: "rgba(0,0,0,0.4)",
} as const;

export default Colors;

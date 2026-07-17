/**
 * Constants — Font Families
 *
 * Typography tokens for the app.
 * Custom fonts will be loaded from assets/fonts in Phase 2.
 */

export const Fonts = {
  regular: "System",
  medium: "System",
  bold: "System",
  light: "System",

  // Font sizes
  size: {
    xs: 10,
    sm: 12,
    base: 14,
    md: 16,
    lg: 18,
    xl: 20,
    "2xl": 24,
    "3xl": 30,
    "4xl": 36,
  },

  // Line heights
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
} as const;

export default Fonts;

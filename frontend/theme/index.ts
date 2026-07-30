import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

// Dala "constellation floating on black velvet" — pure-black void canvas,
// Electric Iris (#8052ff) as the single action color, Saffron (#ffb829) for
// emphasis. The gray scale is remapped dark-first so existing components land
// on Dala surfaces without per-file edits: 50-300 are surfaces/borders on
// black, 400-900 are text grays up to white.
const config = defineConfig({
  cssVarsPrefix: "ccg",
  globalCss: {
    "html, body": {
      bg: "#000000",
      color: "#ffffff",
      lineHeight: "1.6",
      fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
    },
    "::selection": { bg: "#8052ff", color: "#ffffff" },
    "h1, h2, h3, h4": { fontWeight: "400", letterSpacing: "-0.02em" },
  },
  theme: {
    tokens: {
      colors: {
        brand: {
          50: { value: "#1b1233" },
          100: { value: "#2a1d4d" },
          500: { value: "#8052ff" },
          600: { value: "#8f66ff" },
          700: { value: "#9d79ff" },
        },
        saffron: {
          500: { value: "#ffb829" },
        },
        gray: {
          50: { value: "#000000" },
          100: { value: "#121212" },
          200: { value: "#232323" },
          300: { value: "#333333" },
          400: { value: "#9a9a9a" },
          500: { value: "#9a9a9a" },
          600: { value: "#bdbdbd" },
          700: { value: "#d9d9d9" },
          800: { value: "#ededed" },
          900: { value: "#ffffff" },
        },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);

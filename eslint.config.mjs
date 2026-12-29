import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    files: ["app/page.tsx"],
    rules: {
      // In-page navigation uses Next.js Link components; avoid false positives
      // from the legacy rule when resolving fragment-only destinations.
      "@next/next/no-html-link-for-pages": "off",
    },
  },
];

export default eslintConfig;

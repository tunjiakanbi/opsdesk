# OpsDesk Prototype Generator (Figma plugin)

Builds the `OpsDesk — Prototype` file from the plan: variables and styles, MUI components, core screens, and the wired prototype (Flows A–D).

- Source: `src/` (TypeScript, checked against `@figma/plugin-typings`)
- Bundle: `code.js` (committed so the plugin can be imported without a build)

```bash
npm install
npm run build   # type-check + bundle to code.js
```
Import in Figma Desktop: Plugins → Development → Import plugin from manifest… → `manifest.json`.

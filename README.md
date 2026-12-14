# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## CARTO map tiles

Request a free CARTO basemap API key at https://carto.com/basemaps/apikey/, then add it to `quickfood-frontend/.env`:

```env
VITE_CARTO_API_KEY=your-carto-api-key
```

Keep the `.env` file out of version control and restrict the key to your app's allowed domains in the CARTO basemaps dashboard. Vite exposes `VITE_` variables to the browser, so this key is public.

CARTO's free tier includes up to 1 million tile requests per month for commercial use (5 million for non-commercial use). CARTO and OpenStreetMap attribution must remain visible.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

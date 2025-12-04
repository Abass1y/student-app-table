# Tailwind CSS Setup

This project has been updated to use Tailwind CSS. Follow these steps to install and run the project locally:

1. Install dependencies:

```powershell
npm install
```

2. Install Tailwind build tools (dev dependencies):

```powershell
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

3. Start the Vite development server:

```powershell
npm run dev
```

Files added or modified to support Tailwind:
- `tailwind.config.cjs` - Tailwind config
- `postcss.config.cjs` - PostCSS config
- `src/index.css` - includes Tailwind directives
- `src/App.jsx` - updated to use Tailwind utility classes

If you prefer to use `npm` and the config files were already added, simply run `npm install` and `npm run dev`.

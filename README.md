# Laurier Study Room Booking App

A React + Vite application for booking study rooms at Laurier University.

## Setup Instructions

Run these commands in order:

### 1. Create Vite React Project
```bash
npm create vite@latest . -- --template react
```
When prompted, select `React` and confirm to proceed in the current directory.

### 2. Install Base Dependencies
```bash
npm install
```

### 3. Install Tailwind CSS
```bash
npm install -D tailwindcss postcss autoprefixer
```

### 4. Install Supabase Client
```bash
npm install @supabase/supabase-js
```

### 5. Install React Router (for navigation)
```bash
npm install react-router-dom
```

### 6. Configure Tailwind CSS

After running the commands above, update `src/index.css` (or `src/main.css`) to include Tailwind directives:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 7. Setup Environment Variables

Create a `.env` file in the root directory:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 8. Start Development Server
```bash
npm run dev
```

## Project Structure

```
src/
  ├── components/     # Reusable React components
  ├── pages/         # Page components
  └── utils/         # Utility functions and Supabase client
      └── supabaseClient.js
```

## Files Already Created

- `tailwind.config.js` - Tailwind CSS configuration
- `postcss.config.js` - PostCSS configuration
- `src/utils/supabaseClient.js` - Supabase client setup
- Folder structure (components, pages, utils)

## Next Steps

After running the setup commands:
1. Update `.env` with your Supabase credentials
2. Start creating components in `src/components/`
3. Create pages in `src/pages/`
4. Configure routing if needed

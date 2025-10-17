# React Video Editor - Next.js to Vite Migration Guide

## Overview
This guide walks through migrating RVE from a Next.js app to a standalone Vite React application.

## Phase 1: Initial Vite Project Setup

### 1.1 Create New Vite React App
```bash
# Create new Vite project with React + TypeScript
npm create vite@latest rve-vite -- --template react-ts
cd rve-vite
```

### 1.2 Install Core Dependencies

From your current `package.json`, install these dependencies:

```bash
# Core React & Remotion dependencies
npm install react@^18.3.1 react-dom@^18 remotion@4.0.272
npm install @remotion/bundler@4.0.272 @remotion/cli@4.0.272 
npm install @remotion/google-fonts@4.0.272 @remotion/player@4.0.272 
npm install @remotion/renderer@4.0.272

# UI Component libraries (Radix UI)
npm install @radix-ui/react-alert-dialog@^1.1.2 @radix-ui/react-avatar@^1.1.1
npm install @radix-ui/react-collapsible@^1.1.1 @radix-ui/react-context-menu@^2.2.1
npm install @radix-ui/react-dialog@^1.1.6 @radix-ui/react-dropdown-menu@^2.1.2
npm install @radix-ui/react-icons@^1.3.0 @radix-ui/react-label@^2.1.0
npm install @radix-ui/react-popover@^1.1.2 @radix-ui/react-scroll-area@^1.1.0
npm install @radix-ui/react-select@^2.1.1 @radix-ui/react-separator@^1.1.0
npm install @radix-ui/react-slider@^1.2.0 @radix-ui/react-slot@^1.2.3
npm install @radix-ui/react-switch@^1.1.1 @radix-ui/react-tabs@^1.1.3
npm install @radix-ui/react-toast@^1.2.1 @radix-ui/react-toggle@^1.1.0
npm install @radix-ui/react-toggle-group@^1.1.0 @radix-ui/react-tooltip@^1.1.3

# Utility libraries
npm install class-variance-authority@^0.7.0 clsx@^2.1.1 date-fns@^4.1.0
npm install lucide-react@^0.438.0 mediabunny@^1.11.2
npm install react-best-gradient-color-picker@^3.0.14
npm install react-hotkeys-hook@^4.6.1 tailwind-merge@^2.5.2
npm install tailwindcss-animate@^1.0.7 uuid@^10.0.0 zustand@^4.4.6

# Dev dependencies
npm install -D @types/node@^20.19.18 @types/react@^18.3.18 
npm install -D @types/react-dom@^18 @types/uuid@^10.0.0
npm install -D tailwindcss@^3.4.1 postcss@^8 autoprefixer
npm install -D typescript@^5
```

### 1.3 Optional: Theme Support
If you want theme support (light/dark mode):
```bash
npm install zustand # or any state management library for theme
```

Note: `next-themes` is Next.js specific. You'll need to replace it with a custom theme provider.

---

## Phase 2: File Structure Setup

### 2.1 Create Directory Structure
```bash
mkdir -p src/reactvideoeditor/pro
mkdir -p src/lib
mkdir -p src/components/ui
mkdir -p public/icons public/images public/sounds public/rendered-videos
```

### 2.2 Copy Core RVE Folders

Copy these folders from your Next.js app to the Vite app:

```bash
# Copy the entire RVE pro directory (from Next.js project to Vite project)
cp -r app/reactvideoeditor/pro/* src/reactvideoeditor/pro/

# Copy UI components
cp -r components/ui/* src/components/ui/

# Copy lib utilities
cp -r lib/* src/lib/

# Copy public assets
cp -r public/icons public/images public/sounds public/rendered-videos src/public/

# Copy constants file
cp app/constants.ts src/constants.ts

# Copy globals.css
cp app/globals.css src/globals.css
```

---

## Phase 3: Configuration Files

### 3.1 Update `vite.config.ts`

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  optimizeDeps: {
    exclude: ['remotion'], // Remotion doesn't play well with pre-bundling
  },
  server: {
    port: 3000,
    proxy: {
      // Placeholder API proxy - update these when you set up actual API
      '/api': {
        target: 'http://localhost:3001', // Your future API server
        changeOrigin: true,
      },
    },
  },
})
```

### 3.2 Setup Tailwind CSS

Initialize Tailwind:
```bash
npx tailwindcss init -p
```

Update `tailwind.config.js`:
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
```

### 3.3 Update `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,

    /* Path aliases */
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

---

## Phase 4: Code Modifications

### 4.1 Create Theme Provider (Replace next-themes)

Create `src/components/providers/theme-provider.tsx`:

```typescript
import React, { createContext, useContext, useEffect, useState } from 'react'

type Theme = 'dark' | 'light' | 'system'

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const ThemeProviderContext = createContext<ThemeProviderState | undefined>(undefined)

export function ThemeProvider({
  children,
  defaultTheme = 'system',
  storageKey = 'vite-ui-theme',
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem(storageKey) as Theme) || defaultTheme
  )

  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove('light', 'dark')

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      root.classList.add(systemTheme)
      return
    }

    root.classList.add(theme)
  }, [theme])

  const value = {
    theme,
    setTheme: (theme: Theme) => {
      localStorage.setItem(storageKey, theme)
      setTheme(theme)
    },
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)
  if (context === undefined)
    throw new Error('useTheme must be used within a ThemeProvider')
  return context
}
```

### 4.2 Update PostHog Provider (Make it Optional)

Update `src/reactvideoeditor/pro/components/providers/posthog-provider.tsx`:

```typescript
// Make PostHog optional for Vite - you can add it later
import React from 'react';

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  // TODO: Add PostHog integration if needed
  return <>{children}</>;
}
```

### 4.3 Create Main App Component

Create `src/App.tsx`:

```typescript
import React from 'react';
import { ReactVideoEditor } from './reactvideoeditor/pro/components/react-video-editor';
import { HttpRenderer } from './reactvideoeditor/pro/utils/http-renderer';
import { createPexelsVideoAdaptor } from './reactvideoeditor/pro/adaptors/pexels-video-adaptor';
import { createPexelsImageAdaptor } from './reactvideoeditor/pro/adaptors/pexels-image-adaptor';
import { DEFAULT_OVERLAYS } from './constants';
import { CustomTheme } from './reactvideoeditor/pro/hooks/use-extended-theme-switcher';
import './globals.css';

function App() {
  const PROJECT_ID = "TestComponent";

  const handleThemeChange = (themeId: string) => {
    console.log('Theme changed to:', themeId);
  };

  const availableThemes: CustomTheme[] = [
    {
      id: 'rve',
      name: 'RVE',
      className: 'rve',
      color: '#3E8AF5'
    },
  ];

  // Placeholder renderer - points to your future API
  const ssrRenderer = React.useMemo(() => 
    new HttpRenderer('/api/latest/ssr', {
      type: 'ssr',
      entryPoint: '/api/latest/ssr'
    }), []
  );

  return (
    <div className="w-full h-full fixed inset-0">
      <ReactVideoEditor
        projectId={PROJECT_ID}
        defaultOverlays={DEFAULT_OVERLAYS as any}
        fps={30}
        renderer={ssrRenderer}
        disabledPanels={[]}
        availableThemes={availableThemes}
        defaultTheme="dark"
        adaptors={{
          video: [createPexelsVideoAdaptor('YOUR_PEXELS_API_KEY')],
          images: [createPexelsImageAdaptor('YOUR_PEXELS_API_KEY')],
        }}
        onThemeChange={handleThemeChange}
        showDefaultThemes={true}
        sidebarWidth="clamp(350px, 25vw, 500px)"        
        sidebarIconWidth="57.6px"
        showIconTitles={false}
      />
    </div>
  );
}

export default App;
```

### 4.4 Create Entry Point

Create `src/main.tsx`:

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ThemeProvider } from './components/providers/theme-provider';
import { PostHogProvider } from './reactvideoeditor/pro/components/providers/posthog-provider';
import { Toaster } from './reactvideoeditor/pro/components/ui/toaster';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PostHogProvider>
      <ThemeProvider defaultTheme="dark" storageKey="rve-theme">
        <App />
        <Toaster />
      </ThemeProvider>
    </PostHogProvider>
  </React.StrictMode>,
);
```

### 4.5 Update `index.html`

Replace the content of `index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/x-icon" href="/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React Video Editor | Pro</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---

## Phase 5: Handle Next.js Specific Code

### 5.1 Remove "use client" Directives

Find and remove all `"use client"` directives:

```bash
# In your Vite project root
find src -type f -name "*.tsx" -o -name "*.ts" | xargs sed -i '' '/"use client";/d'
find src -type f -name "*.tsx" -o -name "*.ts" | xargs sed -i '' /"'use client'";/d
```

### 5.2 Update Import Paths

Search for any imports from `next/*` and replace them:
- `next/image` → use regular `<img>` tags or install `react-image`
- `next/link` → use `<a>` tags or install `react-router-dom`
- `next/navigation` → use `react-router-dom` or browser APIs

### 5.3 Update Theme Hook Imports

Find all instances of:
```typescript
import { useTheme } from "next-themes"
```

Replace with:
```typescript
import { useTheme } from "@/components/providers/theme-provider"
```

---

## Phase 6: API Placeholder Setup

Since rendering APIs need backend infrastructure, create placeholder endpoints:

### 6.1 Create Mock API Service

Create `src/services/api-service.ts`:

```typescript
// Placeholder API service
// TODO: Replace with actual backend API calls

export class ApiService {
  static async renderVideo(payload: any) {
    console.warn('renderVideo called - API not implemented yet', payload);
    
    // Return mock response
    return {
      success: false,
      message: 'Rendering API not yet implemented. Set up your backend server.',
      renderId: 'mock-render-id',
    };
  }

  static async checkRenderProgress(renderId: string) {
    console.warn('checkRenderProgress called - API not implemented yet', renderId);
    
    return {
      success: false,
      progress: 0,
      message: 'Progress API not yet implemented',
    };
  }

  static async uploadMedia(file: File, userId: string) {
    console.warn('uploadMedia called - API not implemented yet', file.name);
    
    // For now, use local file URLs
    return {
      success: true,
      url: URL.createObjectURL(file),
      fileName: file.name,
    };
  }
}
```

### 6.2 Update HttpRenderer (Optional)

You may need to update the `HttpRenderer` in `src/reactvideoeditor/pro/utils/http-renderer.ts` to handle the mock API or point to your backend when ready.

---

## Phase 7: Testing & Validation

### 7.1 Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

### 7.2 Common Issues & Fixes

#### Issue: "Cannot find module '@/*'"
**Fix:** Ensure `vite.config.ts` has the alias configured and `tsconfig.json` has the paths set.

#### Issue: Remotion build errors
**Fix:** Add `remotion` to `optimizeDeps.exclude` in `vite.config.ts`

#### Issue: CSS not loading
**Fix:** Make sure you import `./globals.css` in `App.tsx` or `main.tsx`

#### Issue: Theme not working
**Fix:** Ensure the `ThemeProvider` wraps your app and `globals.css` has the CSS variables defined

### 7.3 Verify Core Functionality

Test these features:
- [ ] Editor loads without errors
- [ ] Can add text overlays
- [ ] Can add images (with Pexels)
- [ ] Can add videos (with Pexels)
- [ ] Timeline interactions work
- [ ] Theme switching works
- [ ] UI components render correctly

---

## Phase 8: Next Steps

### 8.1 Setup Backend API (When Ready)

Create a separate backend server (Express, Fastify, etc.) to handle:
- `/api/latest/ssr/render` - SSR rendering with Remotion
- `/api/latest/ssr/progress` - Check render progress
- `/api/latest/ssr/download/:id` - Download rendered video
- `/api/latest/local-media/upload` - Upload user media
- `/api/latest/local-media/serve` - Serve uploaded media
- `/api/latest/local-media/delete` - Delete media
- `/api/ai/captions` - AI caption generation

Update the proxy in `vite.config.ts` to point to your backend.

### 8.2 Optional Enhancements

- [ ] Add routing with `react-router-dom` if you need multiple pages
- [ ] Set up analytics (PostHog, GA4, etc.)
- [ ] Add error boundary for better error handling
- [ ] Set up environment variables (`.env`)
- [ ] Add state persistence (localStorage, IndexedDB)
- [ ] Set up Sentry for error tracking (replace `@sentry/nextjs` with `@sentry/react`)

### 8.3 Build for Production

```bash
npm run build
npm run preview  # Preview production build locally
```

---

## Estimated Timeline

- **Phase 1-3** (Setup & File Migration): 30-45 minutes
- **Phase 4** (Code Modifications): 1-2 hours
- **Phase 5** (Next.js Cleanup): 30-60 minutes
- **Phase 6** (API Placeholders): 30 minutes
- **Phase 7** (Testing): 1-2 hours
- **Total**: ~4-6 hours

---

## Quick Reference Checklist

### Pre-Migration
- [ ] Backup current Next.js project
- [ ] Document any custom configurations
- [ ] List all environment variables

### During Migration
- [ ] Create Vite project
- [ ] Install all dependencies
- [ ] Copy RVE components
- [ ] Setup Tailwind
- [ ] Create theme provider
- [ ] Update import paths
- [ ] Remove Next.js specific code
- [ ] Setup API placeholders

### Post-Migration
- [ ] Test all editor features
- [ ] Verify theme switching
- [ ] Check responsive design
- [ ] Test with different browsers
- [ ] Plan backend API implementation

---

## Support & Resources

- **Vite Docs**: https://vitejs.dev/
- **Remotion Docs**: https://www.remotion.dev/
- **Radix UI**: https://www.radix-ui.com/
- **Tailwind CSS**: https://tailwindcss.com/

---

## Notes

1. The rendering functionality will not work until you set up a backend API
2. Local media upload/serve will need a backend solution
3. AI caption generation requires backend integration
4. Consider using a service like AWS Lambda, Vercel, or Railway for the backend
5. You might want to use Remotion Lambda for scalable video rendering

Good luck with your migration! 🚀


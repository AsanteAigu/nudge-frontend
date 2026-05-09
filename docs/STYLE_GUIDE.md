# 🎨 STYLE GUIDE — Nudge Design System
> Claude must follow this file for ALL frontend decisions.
> Do not deviate without developer approval.

---

## 🎯 Design Philosophy

Nudge is **clean, professional, and trustworthy** — like a tool a university would actually endorse. No dark backgrounds, no neon, no AI clichés. Think Google Workspace meets a modern fintech dashboard. Clean white space, one strong accent color, and motion that feels purposeful not decorative.

**Core values:**
- **Trust** — users are giving you access to their inbox. The UI must feel safe and credible.
- **Clarity** — information hierarchy is obvious at a glance
- **Calm** — not alarming or urgent-feeling. Nudge is a gentle assistant.
- **Speed** — everything loads fast and responds instantly

---

## 🎨 Color Tokens

### Background Palette
```css
--color-bg-base:      #F9FAFB   /* Page background — soft off-white, not glaring */
--color-bg-surface:   #FFFFFF   /* Cards, modals, panels */
--color-bg-elevated:  #F3F4F6   /* Hover states, secondary surfaces */
--color-bg-overlay:   #E5E7EB   /* Borders, dividers */
```

### Accent Palette — Emerald Green
```css
--color-accent-primary:   #10B981   /* Primary CTA, power button active, links */
--color-accent-dark:      #059669   /* Hover state on primary */
--color-accent-light:     #D1FAE5   /* Subtle backgrounds, badges */
--color-accent-glow:      #10B98133 /* Glow effect on power button (20% opacity) */
```

### Text Palette
```css
--color-text-primary:   #111827   /* Headlines, important text */
--color-text-secondary: #6B7280   /* Body text, descriptions */
--color-text-muted:     #9CA3AF   /* Placeholders, disabled, meta */
--color-text-inverse:   #FFFFFF   /* Text on green backgrounds */
```

### Status Colors
```css
--color-urgent:   #EF4444   /* Priority 5 — critical emails */
--color-high:     #F97316   /* Priority 4 — high importance */
--color-medium:   #F59E0B   /* Priority 3 — medium */
--color-low:      #10B981   /* Priority 2 — low */
--color-minimal:  #9CA3AF   /* Priority 1 — minimal */
--color-success:  #10B981   /* Success states */
--color-error:    #EF4444   /* Error states */
--color-warning:  #F59E0B   /* Warning states */
```

### Tailwind Config
```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        bg: {
          base: '#F9FAFB',
          surface: '#FFFFFF',
          elevated: '#F3F4F6',
          overlay: '#E5E7EB',
        },
        accent: {
          primary: '#10B981',
          dark: '#059669',
          light: '#D1FAE5',
        },
        nudge: {
          text: '#111827',
          secondary: '#6B7280',
          muted: '#9CA3AF',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-green': 'pulse-green 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        'pulse-green': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(16, 185, 129, 0.4)' },
          '50%': { boxShadow: '0 0 0 16px rgba(16, 185, 129, 0)' },
        }
      }
    }
  }
}
```

---

## 📝 Typography

### Font
```
Primary: Inter (Google Fonts)
Fallback: system-ui, -apple-system, sans-serif
Add to index.html: <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
```

### Type Scale
| Role | Tailwind Class | Usage |
|------|---------------|-------|
| Display | text-4xl font-extrabold | Hero headline |
| H1 | text-3xl font-bold | Page titles |
| H2 | text-xl font-semibold | Section headers |
| H3 | text-lg font-semibold | Card titles |
| Body | text-base font-normal | Descriptions |
| Small | text-sm font-medium | Badges, meta |
| Micro | text-xs font-medium | Labels, timestamps |

---

## 📐 Spacing System (4px grid)
```
p-1 = 4px    gap-1 = 4px
p-2 = 8px    gap-2 = 8px
p-3 = 12px   gap-3 = 12px
p-4 = 16px   gap-4 = 16px
p-6 = 24px   gap-6 = 24px
p-8 = 32px   gap-8 = 32px
p-12 = 48px
p-16 = 64px
```

---

## 🔲 Component Patterns

### Page Wrapper
```jsx
<div className="min-h-screen bg-bg-base">
  <Navbar />
  <main className="max-w-4xl mx-auto px-4 py-8">
    {/* content */}
  </main>
</div>
```

### Card
```jsx
<div className="bg-bg-surface rounded-2xl border border-bg-overlay 
                shadow-sm p-6 hover:shadow-md transition-shadow duration-200">
```

### Primary Button
```jsx
<button className="bg-accent-primary hover:bg-accent-dark text-white 
                   font-semibold px-6 py-3 rounded-xl transition-all duration-200 
                   hover:scale-[1.02] active:scale-[0.98] 
                   shadow-sm shadow-accent-primary/20">
  Connect Gmail
</button>
```

### Secondary Button
```jsx
<button className="border border-bg-overlay hover:border-accent-primary/50 
                   text-nudge-secondary hover:text-nudge-text bg-bg-surface
                   px-6 py-3 rounded-xl transition-all duration-200 font-medium">
  Cancel
</button>
```

### Input Field
```jsx
<input className="w-full bg-bg-surface border border-bg-overlay 
                  focus:border-accent-primary focus:ring-2 focus:ring-accent-primary/20
                  rounded-xl px-4 py-3 text-nudge-text placeholder-nudge-muted 
                  outline-none transition-all duration-200" />
```

### Power Button (THE hero element)
```jsx
/* ACTIVE STATE */
<button className="w-32 h-32 rounded-full bg-accent-primary 
                   shadow-lg shadow-accent-primary/40
                   animate-pulse-green
                   flex items-center justify-center
                   hover:scale-105 active:scale-95
                   transition-transform duration-200">
  <PowerIcon className="w-12 h-12 text-white" />
</button>

/* INACTIVE STATE */
<button className="w-32 h-32 rounded-full bg-bg-elevated 
                   border-2 border-bg-overlay
                   flex items-center justify-center
                   hover:border-accent-primary/50 hover:scale-105
                   transition-all duration-200">
  <PowerIcon className="w-12 h-12 text-nudge-muted" />
</button>
```

### Stat Card (Bento Grid)
```jsx
<div className="bg-bg-surface rounded-2xl border border-bg-overlay p-6">
  <p className="text-nudge-muted text-sm font-medium mb-1">Emails Summarized</p>
  <p className="text-4xl font-extrabold text-nudge-text">127</p>
  <p className="text-accent-primary text-sm font-medium mt-1">↑ 12 since yesterday</p>
</div>
```

### Priority Badge
```jsx
const priorityConfig = {
  5: { label: 'Urgent',   bg: 'bg-red-50',    text: 'text-red-600',    dot: 'bg-red-500' },
  4: { label: 'High',     bg: 'bg-orange-50', text: 'text-orange-600', dot: 'bg-orange-500' },
  3: { label: 'Medium',   bg: 'bg-amber-50',  text: 'text-amber-600',  dot: 'bg-amber-500' },
  2: { label: 'Low',      bg: 'bg-green-50',  text: 'text-green-600',  dot: 'bg-green-500' },
  1: { label: 'Minimal',  bg: 'bg-gray-50',   text: 'text-gray-500',   dot: 'bg-gray-400' },
}
```

### Skeleton Loader
```jsx
/* Always show while data is loading — never blank screens */
<div className="bg-bg-elevated rounded-2xl h-24 animate-pulse" />
```

### OTP Input
```jsx
<div className="flex gap-3 justify-center">
  {[...Array(6)].map((_, i) => (
    <input key={i}
      className="w-12 h-14 text-center text-xl font-bold
                 border-2 border-bg-overlay focus:border-accent-primary
                 rounded-xl outline-none transition-colors duration-200
                 bg-bg-surface text-nudge-text" 
      maxLength={1} />
  ))}
</div>
```

---

## ✨ Animation System (Framer Motion)

### Presets — save in `src/animations/presets.js`
```javascript
export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 0.3, ease: 'easeOut' }
}

export const slideUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, ease: [0.23, 1, 0.32, 1] }
}

export const slideIn = {
  initial: { opacity: 0, x: -12 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.3, ease: 'easeOut' }
}

export const staggerContainer = {
  animate: { transition: { staggerChildren: 0.07 } }
}

export const staggerItem = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, ease: [0.23, 1, 0.32, 1] }
}

export const scaleIn = {
  initial: { opacity: 0, scale: 0.94 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: 0.25, ease: 'backOut' }
}

export const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.25, ease: 'easeInOut' }
}
```

### Power Button Activation Animation
```jsx
// When user hits power button — animate the transition
<motion.button
  whileTap={{ scale: 0.92 }}
  animate={isActive ? {
    scale: [1, 1.05, 1],
    transition: { duration: 0.4, ease: 'easeInOut' }
  } : {}}
>
```

### Log Feed — Staggered Entries
```jsx
<motion.div variants={staggerContainer} initial="initial" animate="animate">
  {logs.map(log => (
    <motion.div key={log.id} variants={staggerItem}>
      <LogCard log={log} />
    </motion.div>
  ))}
</motion.div>
```

---

## 📱 Responsive Breakpoints
```
Default (mobile):  375px+  — single column, stacked layout
sm:                640px+  — wider single column
md:                768px+  — two columns on dashboard
lg:                1024px+ — full dashboard layout with sidebar stats
```

**Mobile-first rule:** Build the mobile layout first. Add md: and lg: classes for wider screens. Never build desktop-only.

---

## 🚫 Anti-Patterns — Never Do These

| ❌ Don't | ✅ Do Instead |
|---------|-------------|
| Use `style={{}}` inline | Use Tailwind classes |
| Use `#FFFFFF` pure white backgrounds | Use `bg-bg-base` (#F9FAFB) |
| Let elements appear instantly | Wrap in Framer Motion |
| Show blank screens while loading | Show skeleton loaders |
| Use different fonts | Inter everywhere |
| Build desktop-only | Mobile-first always |
| Use random spacing | Use the 4px grid (Tailwind scale) |
| Show raw error messages | Show friendly user-facing copy |
| Use dark backgrounds | Clean white/neutral only |

---

## 📝 UI Copy Guidelines

| Element | Example |
|---------|---------|
| Primary CTA | "Activate Nudge", "Connect Gmail", "Verify WhatsApp" |
| Empty dashboard | "No reminders sent yet. Hit the power button to start." |
| Loading | "Loading your summaries..." not "Loading..." |
| Error | "Couldn't connect to Gmail. Try again." not raw error |
| Success | "WhatsApp verified ✓" "Gmail connected ✓" |
| Power ON | "Nudge is active — watching your inbox" |
| Power OFF | "Nudge is paused — tap to reactivate" |

---

*Style Guide — Nudge Design System — May 2026*

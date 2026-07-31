# Task: admin-ui - Admin Panel for Le Délice du Faso

## Work Summary

Built the complete admin panel for the restaurant "Le Délice du Faso" with 9 files across login, layout, sidebar, dashboard, and 5 management pages.

## Files Created

### 1. Admin Login Page — `/src/app/admin/login/page.tsx`
- 'use client' component with password-only login form
- Clean design with restaurant theme (orange/brown/beige gradient background)
- ChefHat icon logo, show/hide password toggle
- POSTs to /api/admin/auth with { password }
- Redirects to /admin/dashboard on success
- Shows error message on failure
- Link back to main site

### 2. Admin Layout — `/src/app/admin/layout.tsx`
- Minimal root layout for /admin/* routes (just passes children through)
- Auth check handled in the (authenticated) route group layout

### 3. Authenticated Layout — `/src/app/admin/(authenticated)/layout.tsx`
- Server component that checks auth using `isAdmin()` from `@/lib/admin-auth`
- Redirects to /admin/login if not authenticated
- Wraps children with AdminSidebar component

### 4. Admin Sidebar — `/src/components/admin/AdminSidebar.tsx`
- Extracted SidebarContent as a separate component (to avoid React lint error)
- Desktop: fixed 64-wide sidebar with dark brown background
- Mobile: hamburger menu with slide-in drawer + overlay
- Navigation links with icons: Dashboard, Menu, Content, Gallery, Hours, Messages
- Active link highlighting (orange accent)
- "Voir le site" link (opens in new tab)
- Logout button
- Restaurant logo + name at top

### 5. Admin Dashboard — `/src/app/admin/(authenticated)/dashboard/page.tsx`
- Stats cards: Total plats au menu, Messages non lus, Images dans la galerie
- Quick action buttons: Add menu item, View messages, Edit content, Manage hours
- Recent messages list (last 5, with read/unread badges)
- Fetches data from 3 APIs on mount in parallel
- Loading skeletons

### 6. Menu Management — `/src/app/admin/(authenticated)/menu/page.tsx`
- Three sections: Menu du Jour, Spécialités Burkinabè, Spécialités Africaines
- Each section shows items with: thumbnail, name, description, price (FCFA), availability/featured toggles, edit/delete buttons
- Add/Edit Dialog with: name, description, price, category (select), availability (switch), featured (switch), image URL, order
- Delete confirmation AlertDialog
- Quick toggle for availability and featured status
- Toast notifications for all CRUD operations
- Refreshes list after each operation

### 7. Content Management — `/src/app/admin/(authenticated)/content/page.tsx`
- Three sections: Page d'accueil, À propos, Contact
- Fields: hero-title, hero-subtitle, hero-welcome (textarea), about-history (textarea), about-philosophy (textarea), contact-phone, contact-email, contact-address, contact-whatsapp, restaurant-name
- Single "Sauvegarder" button that PUTs all changes at once
- Loads content on mount from /api/admin/content
- Toast on success/error

### 8. Gallery Management — `/src/app/admin/(authenticated)/gallery/page.tsx`
- Grid layout of gallery images with thumbnails
- Each card shows: image preview, alt text, active toggle, edit/delete buttons, order
- Add/Edit Dialog with: URL, alt description, order, active toggle, image preview
- Delete confirmation
- Toggle active status inline
- Toast notifications

### 9. Hours Management — `/src/app/admin/(authenticated)/hours/page.tsx`
- All 7 days listed with: day name, open time, close time, closed toggle
- Responsive: card layout on mobile, grid on desktop
- Closed days highlighted with red tint and "Fermé" badge
- Time inputs disabled when day is marked closed
- "Sauvegarder" button saves all hours at once

### 10. Messages Management — `/src/app/admin/(authenticated)/messages/page.tsx`
- List of messages sorted by date (newest first)
- Each message: sender name, email, phone, message text, date, read/unread badge
- Orange left border for unread messages
- "Marquer comme lu" button on unread messages
- Delete with confirmation
- Unread count badge in header

## Design Implementation
- Warm restaurant colors throughout: orange (#E8751A), brown (#5C3D2E), beige (#F5E6D0), warm white (#FFF8F0)
- Dark brown sidebar with orange accent for active items
- Professional but warm feel
- All shadcn/ui components used: Button, Card, Input, Textarea, Label, Dialog, Switch, Badge, Select, Separator, AlertDialog, Skeleton
- Lucide-react icons throughout
- Responsive design (mobile-first with breakpoints)
- Loading states with skeletons
- Toast notifications for all operations

## Issues Fixed
- Moved SidebarContent outside of AdminSidebar render to fix React hooks lint error (components cannot be defined during render)
- Cleared .next cache to fix stale Prisma client (db.adminSession was undefined)
- Used route group `(authenticated)` pattern to avoid infinite redirect loop on login page

## Test Results
All pages return 200 status codes when authenticated:
- /admin/login → 200
- /admin/dashboard → 200 (307 redirect when not authenticated)
- /admin/menu → 200
- /admin/content → 200
- /admin/gallery → 200
- /admin/hours → 200
- /admin/messages → 200

Login API works correctly: POST /api/admin/auth returns {"success":true}
Auth check works: GET /api/admin/auth/check returns {"authenticated":true}
ESLint passes cleanly

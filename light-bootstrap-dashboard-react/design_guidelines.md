# Consolv ERP Design Guidelines

## Design Approach: Productivity-First System Design

**Selected Approach:** Design System (Material Design + Linear-inspired patterns)
**Justification:** Consolv is a data-intensive construction management platform requiring consistency, efficiency, and clarity across 25+ screens with complex workflows (labor tracking, inventory, finances, rentals).

**Key Design Principles:**
- Clarity over decoration - information must be instantly scannable
- Efficiency in multi-step workflows
- Consistency across all modules for reduced cognitive load
- Data density balanced with breathing room

---

## Core Design Elements

### A. Color Palette

**Light Mode:**
- Primary: 210 100% 45% (Construction Blue - trust, stability)
- Primary Hover: 210 100% 38%
- Surface: 0 0% 100% (white cards/panels)
- Background: 210 20% 98% (subtle blue-gray)
- Border: 210 15% 88%
- Text Primary: 210 20% 15%
- Text Secondary: 210 10% 45%
- Success: 142 76% 36% (attendance present, payment success)
- Warning: 38 92% 50% (low stock, pending actions)
- Error: 0 84% 60% (absences, overdue)

**Dark Mode:**
- Primary: 210 100% 55%
- Primary Hover: 210 100% 62%
- Surface: 210 15% 12%
- Background: 210 20% 8%
- Border: 210 15% 20%
- Text Primary: 210 15% 95%
- Text Secondary: 210 10% 65%

### B. Typography

**Font System:** Inter (via Google Fonts) - excellent for data-heavy interfaces
- **Headings:** 600 weight, tight tracking (-0.02em)
  - H1: text-3xl (dashboard titles)
  - H2: text-2xl (module headers)
  - H3: text-xl (card headers, section titles)
- **Body:** 400 weight
  - Base: text-base (general content)
  - Small: text-sm (table data, metadata)
  - Tiny: text-xs (timestamps, helper text)
- **Interactive:** 500 weight (buttons, tabs, active states)
- **Data/Numbers:** 500 weight, tabular-nums (financial data, quantities)

### C. Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16
- Micro spacing: p-2, gap-2 (tight grouped elements)
- Standard spacing: p-4, gap-4 (cards, form fields)
- Section spacing: p-6, p-8 (module containers)
- Page padding: p-12, p-16 (dashboard margins)

**Grid System:**
- Dashboard: 3-column grid (lg:grid-cols-3) for overview cards
- Data tables: Full-width with horizontal scroll on mobile
- Forms: 2-column (lg:grid-cols-2) with full-width on mobile
- Detail pages: Sidebar (w-64) + main content area

### D. Component Library

**Navigation:**
- Sidebar: Fixed left panel (w-64) with module icons + labels, collapsible on mobile
- Top bar: User profile, notifications, search (h-16)
- Breadcrumbs: text-sm with separator for deep navigation

**Data Display:**
- Cards: rounded-lg shadow-sm border with p-6
- Tables: Striped rows, sticky headers, sortable columns, row hover states
- Status badges: rounded-full px-3 py-1 text-xs (Present/Absent, In-Stock/Low-Stock)
- Stats cards: Large numbers (text-3xl font-bold) with trend indicators

**Forms:**
- Input fields: h-10 rounded-md border with focus ring
- Labels: text-sm font-medium mb-2
- Select dropdowns: Custom styled with chevron icon
- Date pickers: Calendar overlay with range selection
- File upload: Drag-drop zone with preview thumbnails
- Validation: Inline error messages (text-sm text-error)

**Actions:**
- Primary buttons: bg-primary text-white h-10 px-6 rounded-md
- Secondary buttons: border border-primary text-primary
- Icon buttons: p-2 rounded-md (for table actions, quick edits)
- FAB: Fixed bottom-right for "Add" actions (Add Labor, Add Inventory)

**Overlays:**
- Dialogs: max-w-2xl centered with backdrop blur
- Drawers: Slide from right (w-96) for detail views
- Toasts: Top-right notifications with auto-dismiss

### E. Module-Specific Patterns

**Dashboard:**
- Greeting header with date/time
- 6 module cards in 3-column grid with icons, counts, quick actions
- Recent activity feed on right sidebar

**Labour Management:**
- List view: Avatar + name + role + site assignment in table rows
- Detail page: Left profile card + right tabbed content (attendance, payments, documents)
- Attendance: Daily calendar view with color-coded presence indicators

**Inventory:**
- Card grid view with item images, stock levels, category tags
- Filters: Sidebar with category checkboxes, stock status, site selector
- Low stock alerts: Warning badge with threshold indicator

**Finance:**
- Chart dashboard: Line charts for revenue/expenses, bar charts for monthly breakdown
- Payment table: Sortable by date/amount/worker with export button

**Equipment Rental:**
- Equipment cards: Image, model info, availability status, rent/return buttons
- Timeline view: Gantt-style visualization of rental periods

### F. Animations

**Minimal, Purposeful Animations:**
- Page transitions: 150ms ease-out fade
- Dropdown/drawer: 200ms slide with ease-out
- Loading states: Skeleton screens (animate-pulse) for data fetch
- Success feedback: 300ms scale + checkmark for form submissions
- NO decorative animations, parallax, or scroll effects

---

## Images

**No hero images** - this is a functional ERP application, not marketing content.

**Functional Images Only:**
- Equipment photos in rental module (square thumbnails, 200x200)
- Labor profile avatars (circular, 80x80 on detail page, 40x40 in lists)
- Inventory item images (product shots, 300x300 in cards)
- Company logo in sidebar (160x40, white/colored versions)
- Empty state illustrations (simple line art for "No data" screens)

---

## Critical Implementation Notes

- **Consistent dark mode:** All form inputs, tables, cards must support dark mode seamlessly
- **Data density:** Prioritize information display over whitespace - construction teams need quick data access
- **Mobile responsive:** Tables must collapse to cards on mobile, sidebar converts to drawer
- **Performance:** Lazy load tables (virtual scrolling for 1000+ rows), optimize chart rendering
- **Accessibility:** WCAG AA contrast, keyboard navigation for all workflows, screen reader labels
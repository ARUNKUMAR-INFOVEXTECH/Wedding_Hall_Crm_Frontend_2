# HallFlow — Marriage Hall CRM Frontend

A professional Next.js frontend for the HallFlow marriage hall management system.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Set environment variable
echo "NEXT_PUBLIC_API_URL=https://wedex-crm-backend.onrender.com" > .env.local

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## 📦 Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS** — utility-first styling
- **Recharts** — data visualization
- **React Hot Toast** — notifications
- **Axios** — HTTP client
- **js-cookie** — cookie management
- **date-fns** — date formatting
- **lucide-react** — icons

## 📁 Project Structure

```
app/
├── landing/        # Public landing page
├── login/          # Authentication
├── dashboard/      # Hall owner dashboard
├── bookings/       # Booking management + detail view
├── customers/      # Customer CRM + detail view
├── payments/       # Payment tracking
├── vendors/        # Vendor management
├── calendar/       # Visual event calendar
├── staff/          # Staff management
└── admin/          # Super admin panel
    ├── halls/      # Hall management
    ├── packages/   # Subscription packages
    └── subscriptions/ # Subscription management

components/
├── layout/
│   ├── Sidebar.tsx     # Navigation sidebar
│   └── AppShell.tsx    # Main layout wrapper
└── ui/
    └── index.tsx       # Reusable UI components

lib/
├── api.ts          # All API calls
├── auth.tsx        # Auth context & hooks
└── utils.ts        # Helper utilities
```

## 🔐 Roles

| Role | Access |
|------|--------|
| `super_admin` | Admin panel — manage halls, packages, subscriptions |
| `owner` | Full hall management — all CRM features + staff |
| `manager` | Bookings, customers, payments, vendors, calendar |
| `staff` | Read-only — bookings, customers, calendar |

## 🎨 Design

- **Font**: Plus Jakarta Sans (body) + Playfair Display (headings)
- **Primary Color**: Indigo (#4f46e5)
- **Theme**: Clean white light theme with subtle shadows
- **Calendar**: Full month-view calendar with event color coding by booking status

## 📱 Features

- ✅ Role-based navigation and access control
- ✅ Token refresh with automatic retry
- ✅ Responsive mobile layout with sidebar drawer
- ✅ Paginated data tables
- ✅ Search and filter across all entities
- ✅ Visual revenue charts (area + bar)
- ✅ Interactive monthly calendar
- ✅ Customer card grid view
- ✅ Vendor management with service type filtering
- ✅ Full booking lifecycle (create → pay → complete/cancel)
- ✅ Payment tracking with overpayment prevention
- ✅ Super admin hall & subscription management

## 🌐 API

Backend: `https://wedex-crm-backend.onrender.com`

All API calls are centralized in `lib/api.ts`.

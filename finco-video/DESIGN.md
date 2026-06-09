# FINCO — Design System (Extracted from Actual App)

## Overview
Light theme, clean corporate SaaS. White cards on #eef2f6 gray-blue background. White sidebar with thin borders. Inter font throughout. Inline styles, no dark mode. Stripe/Postman aesthetic.

## Colors (exact from codebase)
- **Page Background**: `#eef2f6`
- **Card/Surface**: `#ffffff`
- **Border**: `#e8ecf1`
- **Border Light**: `#f1f5f9`
- **Text Primary**: `#1a2332`
- **Text Secondary**: `#374151`
- **Text Tertiary**: `#6b7280`
- **Text Muted**: `#9ca3af`
- **Brand Primary**: `#1e3a5f` (deep navy — buttons, branding)
- **Brand Secondary**: `#3b5998` (active nav, accents)
- **Focus Blue**: `#93c5fd`
- **Table Header BG**: `#f8fafc`
- **Row Hover**: `#f0f4ff`
- **Row Alt**: `#fafbfc`

## Status Colors (exact from StatusBadge.tsx)
- Active: bg `#dcfce7`, text `#16a34a`
- Inactive: bg `#ffedd5`, text `#ea580c`
- Blacklisted: bg `#fee2e2`, text `#dc2626`
- Onboarding: bg `#fef9c3`, text `#ca8a04`
- Draft: bg `#f1f5f9`, text `#64748b`

## Dashboard Stat Colors (exact from Dashboard.tsx)
- Active Services: bg `#fce4ec`, text `#c62828`
- Total Service Hits: bg `#e8f5e9`, text `#2e7d32`
- Total Success: bg `#e8f5e9`, text `#2e7d32`
- Total Failure: bg `#f3e5f5`, text `#6a1b9a`

## Chart Colors (exact from Dashboard.tsx)
- `#f472b6`, `#c084fc`, `#d4a574`, `#93c5fd`, `#f87171`
- `#86efac`, `#6366f1`, `#fbbf24`, `#34d399`, `#fb923c`
- `#a78bfa`, `#f9a8d4`, `#67e8f9`

## Typography
- Font: Inter (300-700)
- Page Title: 16px/600
- Stat Value: 26px/700, color #1e3a5f (StatCard) or stat-specific color (Dashboard)
- Stat Label: 11px/500, color #9ca3af
- Table Header: 11px/600, uppercase, letter-spacing 0.5px, color #64748b
- Table Cell: 13px/400, color #374151
- Nav Item: 13px/500-600
- Sidebar Brand: "netwin" 16px/700 color #1e3a5f

## Component Patterns
- Card: bg #fff, border 1px solid #e8ecf1, border-radius 10-12px
- StatCard: padding 16px 18px, icon box 40x40 border-radius 10px
- Dashboard StatCard: padding 14px 12px, border-radius 10px, centered text
- StatusBadge: padding 3px 12px, border-radius 20px, 12px/600
- Primary Button: bg #1e3a5f, color #fff, border-radius 8px, 13px/600
- Sidebar: 220px wide, white, border-right #e8ecf1
- TopBar: 56px tall, white, border-bottom #e8ecf1
- Active nav: left 3px bar #3b5998, text #3b5998

# MikroTik NCM (Network Configuration Management)

A modern, "Git-style" configuration management and change tracking system specifically designed for MikroTik routers. This application allows you to monitor, compare, and rollback configurations with ease through a premium web interface.

---

## 🚀 Overview

**MikroTik NCM** provides a robust way to manage router configurations by capturing periodic snapshots and performing detailed diffing (comparison) between versions. It helps network administrators track **who** changed **what**, **when**, and **where**, providing an audit trail similar to a Git repository.

### Key Features
- **🏠 Dashboard**: Quick overview of device health, recent changes, and active alerts.
- **📡 Device Management**: List and detail views for all managed MikroTik routers.
- **📋 Change Log**: Audit trail of every configuration change detected across the network.
- **🔍 Diff Viewer**: Powerful side-by-side or unified view to compare configurations.
- **⏪ Rollback Center**: One-click restoration of previous configuration states.
- **🔔 Smart Alerts**: Notifications via Telegram, Email, or Webhook when changes occur.
- **⚙️ Integrated Scheduler**: Customizable polling intervals for automatic backups.

---

## 🛠 Tech Stack

### Frontend
- **Framework**: Vite + React
- **Styling**: Vanilla CSS (Modern CSS Variables & BEM)
- **Icons**: Lucide React
- **Diff Engine**: js-diff / Custom diffing logic
- **Internationalization**: Bilingual support (ID/EN)

### Backend (Planned/Phase 3)
- **Engine**: Python (FastAPI)
- **Database**: PostgreSQL (Snapshots & Metadata)
- **Connection**: SSH (Paramiko) & RouterOS API
- **Worker**: Celery + Redis for scheduled polling

---

## 📂 Project Structure

```text
mikrotik-ncm/
├── frontend/             # React + Vite application
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Main application views
│   │   ├── theme/        # CSS variables & global styles
│   │   └── i18n/         # Language translations (ID/EN)
│   └── ...
├── implementation_plan.md # Detailed technical & design documentation
└── README.md             # This file
```

---

## 🚦 Getting Started

### Prerequisites
- Node.js (v18 or later)
- npm or yarn

### Installation & Development
1. Navigate to the frontend directory:
   ```powershell
   cd frontend
   ```
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Run the development server:
   ```powershell
   npm run dev
   ```
4. Open your browser at `http://localhost:5173`.

---

## 📄 Documentation

For a deep dive into the architecture, design tokens, and future implementation phases, please refer to the [Implementation Plan](./implementation_plan.md).

---

## 🎨 Design Philosophy

The UI is inspired by **GitHub's Design System**, featuring:
- **Dark & Light Mode** support.
- **Glassmorphism** effects for a premium feel.
- **Mobile-First** responsive layouts.
- **Rich Micro-animations** for better user engagement.

---

Developed with ❤️ for MikroTik Network Administrators.

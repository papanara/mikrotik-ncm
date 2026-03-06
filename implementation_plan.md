# MikroTik NCM (Network Configuration Management) — Frontend Plan

Modul **Change Tracking / NCM** untuk MikroTik yang dirancang dengan pendekatan "Git-style diffing". Dokumen ini fokus pada **desain frontend**: UI/UX, navigasi, komponen, dan design system.

---

## User Review Required

> [!IMPORTANT]
> Dokumen ini adalah rancangan UI/UX lengkap. Silakan review semua section dan beri feedback sebelum masuk ke tahap coding. Beberapa hal yang perlu diputuskan:
> 1. **Tech stack**: Rencana menggunakan **Vite + React** (atau vanilla JS jika preferred?)
> 2. **Backend**: Rencana menggunakan **Python (FastAPI)** sebagai backend — apakah sudah ada backend yang ingin dipakai?
> 3. **Koneksi MikroTik**: Apakah sudah ada infrastruktur koneksi ke MikroTik (SSH/API) dari project lain yang bisa di-reuse?
> 4. **Bahasa UI**: Bahasa Indonesia atau Inggris?

---

## 1. Sitemap & Navigasi

Navigasi menggunakan **sidebar** tetap di kiri (collapsible) + **top bar** untuk user info & notifikasi.

```mermaid
graph TD
    A["🏠 Dashboard"] --> B["📡 Devices"]
    B --> B1["Device List"]
    B --> B2["Device Detail"]
    B2 --> B3["Live Config"]
    B2 --> B4["Snapshot History"]
    B4 --> B5["Diff Viewer"]
    A --> C["📋 Change Log / Audit Trail"]
    A --> D["🔔 Alerts & Notifications"]
    D --> D1["Alert Rules"]
    D --> D2["Notification Channels"]
    A --> E["⏪ Rollback Center"]
    A --> F["⚙️ Settings"]
    F --> F1["Scheduler / Polling"]
    F --> F2["User Management"]
    F --> F3["Syslog Config"]
```

### Sidebar Menu Items

| Icon | Label | Route | Deskripsi |
|------|-------|-------|-----------|
| 🏠 | Dashboard | `/` | Overview semua device & perubahan terkini |
| 📡 | Devices | `/devices` | Daftar semua router MikroTik |
| 📋 | Change Log | `/changelog` | Riwayat semua perubahan (audit trail) |
| 🔔 | Alerts | `/alerts` | Konfigurasi & riwayat notifikasi |
| ⏪ | Rollback | `/rollback` | Pusat rollback konfigurasi |
| ⚙️ | Settings | `/settings` | Pengaturan aplikasi |

---

## 2. Page-by-Page UI/UX Design

### 2.1 Dashboard (`/`)

**Tujuan**: Memberikan overview cepat kondisi semua device dan perubahan terkini.

#### Layout (Grid 12 kolom):

```
┌──────────────────────────────────────────────────────┐
│  TOP BAR: Logo │ Search │ Notifications Bell │ User  │
├────────┬─────────────────────────────────────────────┤
│        │  STATS ROW (4 cards)                        │
│        │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐       │
│  SIDE  │  │Total │ │Online│ │Chang │ │Alert │       │
│  BAR   │  │Device│ │     │ │Today │ │Active│       │
│        │  └──────┘ └──────┘ └──────┘ └──────┘       │
│        ├─────────────────────────────────────────────┤
│        │  ┌─────────────────┐ ┌───────────────────┐  │
│        │  │ RECENT CHANGES  │ │  DEVICE STATUS    │  │
│        │  │ (Timeline)      │ │  (Table/Grid)     │  │
│        │  │                 │ │                   │  │
│        │  │ • 10:30 FW rule │ │  Router-A ✅      │  │
│        │  │ • 09:15 NAT del │ │  Router-B ✅      │  │
│        │  │ • 08:00 IP add  │ │  Router-C ⚠️      │  │
│        │  └─────────────────┘ └───────────────────┘  │
│        ├─────────────────────────────────────────────┤
│        │  CHANGE HEATMAP (calendar-style)            │
│        │  ░░▓▓░░░▓░░▓▓▓░░░░░▓░░░░░▓▓░░             │
│        └─────────────────────────────────────────────┘
└────────┘
```

#### Komponen Dashboard:
- **Stat Cards** (4 buah): Total Devices, Online/Offline, Changes Today, Active Alerts
- **Recent Changes Timeline**: List 10 perubahan terkini dengan format "Waktu — Device — User — Ringkasan"
- **Device Status Grid**: Tabel mini dengan status online/offline tiap device + indikator last change
- **Change Heatmap**: Visualisasi kalender (mirip GitHub contribution graph) menunjukkan intensitas perubahan per hari

---

### 2.2 Devices — List (`/devices`)

**Tujuan**: Menampilkan semua router MikroTik yang dikelola.

#### Layout:
```
┌─────────────────────────────────────────────────────────────┐
│  [+ Add Device]   [Search...]   [Filter: Status ▼] [Group ▼]│
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────┐│
│  │ Device Name  │ IP Address  │ Model   │ Status │ Last    ││
│  │              │             │         │        │ Change  ││
│  ├──────────────┼─────────────┼─────────┼────────┼─────────┤│
│  │ Router-HQ    │ 10.0.0.1    │ CCR1036 │ ✅ Online│ 5m ago ││
│  │ Router-BR-01 │ 10.0.1.1    │ hAP ac² │ ✅ Online│ 2h ago ││
│  │ Router-BR-02 │ 10.0.2.1    │ RB750Gr3│ ❌ Offline│ 1d ago ││
│  └─────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
```

#### Fitur:
- **Add Device modal**: Form input IP, port, credentials (SSH/API), label, group
- **Bulk actions**: Select multiple → Backup Now, Delete
- **Quick actions per row**: Backup Now, View Config, View History
- **Status badge**: Online (hijau), Offline (merah), Syncing (kuning)
- **Tags/Groups**: Untuk mengelompokkan (misal: HQ, Branch, Core)

---

### 2.3 Device Detail (`/devices/:id`)

**Tujuan**: Detail lengkap satu device dengan tab-based navigation.

#### Tab Structure:
```
┌─────────────────────────────────────────────────────────┐
│  ← Back    Router-HQ  (10.0.0.1)   [Backup Now] [Edit] │
├─────────────────────────────────────────────────────────┤
│  [Overview] [Live Config] [Snapshots] [Changes] [Logs]  │
├─────────────────────────────────────────────────────────┤
│                                                         │
│          (Konten berdasarkan tab aktif)                  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Tab Overview**: Info device (model, RouterOS version, uptime, last backup time, total snapshots)

**Tab Live Config**: Menampilkan current `/export` dengan syntax highlighting (mirip code editor). Bisa copy, search within, dan filter per section.

**Tab Snapshots**: Daftar semua config snapshot yang tersimpan, dengan:
- Timestamp
- Trigger (Scheduled / Manual / Syslog)
- Hash (SHA256 pendek)
- Tombol Compare (pilih 2 snapshot untuk di-diff)

**Tab Changes**: Timeline perubahan khusus device ini

**Tab Logs**: MikroTik system log yang relevan (login events, config changes)

---

### 2.4 Diff Viewer (`/devices/:id/diff/:snapshotA/:snapshotB`)

**Tujuan**: Menampilkan perbandingan konfigurasi side-by-side. **Ini adalah fitur paling penting.**

#### Layout:
```
┌──────────────────────────────────────────────────────────────┐
│  Comparing: Snapshot #42 (Mar 5, 10:00) ↔ Snapshot #43      │
│  [Unified ▼]  [Filter by Section ▼]  [Copy Diff]            │
├──────────────────────────────────────────────────────────────┤
│  Section: /ip firewall filter  (+3  -1  ~2)                 │
│  ┌────────────────────────────┬─────────────────────────────┐│
│  │  OLD (Snapshot #42)        │  NEW (Snapshot #43)         ││
│  ├────────────────────────────┼─────────────────────────────┤│
│  │  10: add chain=forward     │  10: add chain=forward      ││
│  │  11: action=accept         │  11: action=accept          ││
│  │▐ 12: src=10.0.0.0/24   RED │▐ 12: src=192.168.0.0/16 GRN││
│  │                            │▐ 13: comment="new rule" GRN ││
│  │  14: add chain=input       │  14: add chain=input        ││
│  └────────────────────────────┴─────────────────────────────┘│
├──────────────────────────────────────────────────────────────┤
│  Section: /ip address  (+1  -0  ~0)                          │
│  ┌────────────────────────────┬─────────────────────────────┐│
│  │  (unchanged lines...)      │  (unchanged lines...)       ││
│  │                            │▐ 5: add address=172.16.0.1  ││
│  └────────────────────────────┴─────────────────────────────┘│
├──────────────────────────────────────────────────────────────┤
│  CHANGE SUMMARY                                              │
│  ┌──────────────────────────────────────────────────────────┐│
│  │ Category     │ Added │ Removed │ Modified │ Impact Level ││
│  │ Firewall     │   1   │    0    │    1     │ 🔴 Critical  ││
│  │ IP Address   │   1   │    0    │    0     │ 🟡 Medium    ││
│  │ NAT          │   0   │    1    │    0     │ 🟡 Medium    ││
│  └──────────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────────┘
```

#### Fitur Diff Viewer:
- **View Mode Toggle**: Side-by-side (default) atau Unified (single column)
- **Section Filter**: Filter per kategori MikroTik (Firewall, NAT, IP, Queue, dll)
- **Color Coding**: Hijau = added, Merah = removed, Kuning = modified
- **Line Numbers**: Nomor baris di setiap sisi
- **Change Summary Table**: Ringkasan perubahan per kategori + impact level
- **Syntax Highlighting**: RouterOS syntax highlighting
- **Mini-map**: Scrollbar overview yang menunjukkan lokasi perubahan (seperti di VSCode)
- **Collapse Unchanged**: Baris yang tidak berubah bisa di-collapse ("... 15 unchanged lines ...")

---

### 2.5 Change Log / Audit Trail (`/changelog`)

**Tujuan**: Mencatat semua perubahan di semua device dengan filter lengkap.

#### Layout:
```
┌──────────────────────────────────────────────────────────────┐
│  FILTERS:                                                    │
│  [Date Range: 📅] [Device: All ▼] [User: All ▼]             │
│  [Category: All ▼] [Impact: All ▼] [Search...]              │
├──────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────────┐│
│  │ ● Mar 5, 10:32  │ Router-HQ     │ admin     │ Firewall  ││
│  │   Menghapus NAT rule #5, Menambah filter rule baru       ││
│  │   Impact: 🔴 Critical    [View Diff] [Rollback]         ││
│  ├──────────────────────────────────────────────────────────┤│
│  │ ● Mar 5, 09:15  │ Router-BR-01  │ teknisi_a │ IP Addr   ││
│  │   Menambah IP 172.16.0.1/24 pada ether5                  ││
│  │   Impact: 🟡 Medium      [View Diff] [Rollback]         ││
│  ├──────────────────────────────────────────────────────────┤│
│  │ ● Mar 4, 22:00  │ Router-HQ     │ scheduler │ Backup    ││
│  │   Scheduled backup — No changes detected ✅               ││
│  │   Impact: ⚪ None         [View Snapshot]                ││
│  └──────────────────────────────────────────────────────────┘│
│                                                              │
│  [← Prev]  Page 1 of 24  [Next →]                           │
└──────────────────────────────────────────────────────────────┘
```

#### Fitur:
- **Timeline view** (default) & **Table view** toggle
- **Advanced filter**: Kombinasi device, user, kategori, tingkat impact, rentang waktu
- **Export**: Download log sebagai CSV/PDF
- **Quick actions**: View Diff, Rollback langsung dari list item
- **Search**: Full-text search dalam ringkasan perubahan

---

### 2.6 Alerts & Notifications (`/alerts`)

**Tujuan**: Konfigurasi dan monitoring notifikasi perubahan.

#### Sub-tabs:

**Tab Alert History**: Riwayat semua alert yang dikirim
```
┌──────────────────────────────────────────────────────────────┐
│  ● 10:32  Router-HQ  Firewall rule changed  → Sent Telegram ✅│
│  ● 09:15  Router-BR  IP Address added       → Sent Email ✅   │
│  ● 08:00  Router-HQ  BGP peer changed       → Failed ❌       │
└──────────────────────────────────────────────────────────────┘
```

**Tab Alert Rules**: Aturan kapan alert dikirim
```
┌──────────────────────────────────────────────────────────────┐
│  [+ New Rule]                                                │
│  ┌──────────────────────────────────────────────────────────┐│
│  │ Rule: "Critical Firewall Changes"                        ││
│  │ Trigger: Category = Firewall AND Impact = Critical       ││
│  │ Channels: Telegram, Email                                ││
│  │ Status: ✅ Active             [Edit] [Disable] [Delete]  ││
│  └──────────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────────┘
```

**Tab Notification Channels**: Setup koneksi Telegram Bot, Email SMTP, Webhook
```
┌──────────────────────────────────────────────────────────────┐
│  [+ Add Channel]                                             │
│  ┌──────────────────────────────────────────────────────────┐│
│  │ 📱 Telegram — Bot: @ncm_alert_bot  │ ✅ Connected [Test] ││
│  │ 📧 Email — smtp.gmail.com          │ ✅ Connected [Test] ││
│  │ 🔗 Webhook — https://hooks.slack.. │ ❌ Failed    [Test] ││
│  └──────────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────────┘
```

---

### 2.7 Rollback Center (`/rollback`)

**Tujuan**: One-click rollback konfigurasi ke state sebelumnya.

#### Layout:
```
┌──────────────────────────────────────────────────────────────┐
│  ⚠️ ROLLBACK CENTER — Operate with Caution                  │
├──────────────────────────────────────────────────────────────┤
│  Step 1: Select Device     [Router-HQ ▼]                    │
│  Step 2: Select Snapshot   [Snapshot #42 — Mar 5, 08:00 ▼]  │
│  Step 3: Preview Changes                                     │
│  ┌──────────────────────────────────────────────────────────┐│
│  │  (Diff preview: current config ↔ selected snapshot)      ││
│  │  Lines to ADD: 3  │  Lines to REMOVE: 5  │  MODIFY: 2   ││
│  └──────────────────────────────────────────────────────────┘│
│  Step 4: Confirm                                             │
│  ┌──────────────────────────────────────────────────────────┐│
│  │  ☑ Create backup of current config before rollback       ││
│  │  ☑ Send notification after rollback                      ││
│  │  Type "ROLLBACK" to confirm: [____________]              ││
│  └──────────────────────────────────────────────────────────┘│
│                               [Cancel]  [🔴 Execute Rollback]│
└──────────────────────────────────────────────────────────────┘
```

#### Safety Features:
- **Preview diff** sebelum rollback (wajib lihat dulu)
- **Auto-backup** current config sebelum rollback
- **Confirmation typing**: Harus ketik "ROLLBACK" untuk konfirmasi
- **Rollback history**: Log rollback yang pernah dilakukan

---

### 2.8 Settings (`/settings`)

#### Sub-pages:

**Scheduler**: Atur jadwal polling per device (interval, waktu, hari)

**User Management**: Daftar user aplikasi, role (Admin, Viewer, Operator)

**Syslog Config**: Konfigurasi penerimaan syslog dari MikroTik

**General**: Timezone, retention period, bahasa

---

## 3. Design System

### 3.1 Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `--bg-primary` | `#0F1117` | Background utama (dark) |
| `--bg-secondary` | `#161B26` | Card / panel background |
| `--bg-tertiary` | `#1E2433` | Input fields, hover states |
| `--border` | `#2A3146` | Border cards & dividers |
| `--text-primary` | `#E8ECF4` | Teks utama |
| `--text-secondary` | `#8B95A8` | Teks sekunder |
| `--accent-blue` | `#3B82F6` | Primary action, links |
| `--accent-green` | `#22C55E` | Success, online, added lines |
| `--accent-red` | `#EF4444` | Error, offline, removed lines |
| `--accent-yellow` | `#F59E0B` | Warning, modified lines |
| `--accent-purple` | `#A855F7` | Info badges |

### 3.2 Typography

| Element | Font | Size | Weight |
|---------|------|------|--------|
| Heading H1 | Inter | 28px | 700 |
| Heading H2 | Inter | 22px | 600 |
| Heading H3 | Inter | 18px | 600 |
| Body | Inter | 14px | 400 |
| Small / Caption | Inter | 12px | 400 |
| Code / Config | JetBrains Mono | 13px | 400 |
| Monospace (Diff) | JetBrains Mono | 13px | 400 |

### 3.3 Spacing Scale

Base unit: `4px`. Scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64px

### 3.4 Component Library

| Component | Deskripsi |
|-----------|-----------|
| `StatCard` | Card dengan icon, label, value, dan trend indicator |
| `DeviceRow` | Row di device table dengan status badge |
| `TimelineItem` | Item di change log timeline |
| `DiffBlock` | Side-by-side atau unified diff view |
| `DiffSummary` | Tabel ringkasan perubahan per kategori |
| `ConfigViewer` | Code viewer dengan syntax highlighting RouterOS |
| `SnapshotCard` | Card untuk satu snapshot (timestamp, hash, actions) |
| `AlertRuleCard` | Card konfigurasi satu alert rule |
| `ChannelCard` | Card notification channel (Telegram/Email/Webhook) |
| `Modal` | Dialog untuk Add Device, Confirm Rollback, dll |
| `Sidebar` | Navigasi utama, collapsible |
| `TopBar` | Logo, search global, notifications, user menu |
| `Badge` | Status (Online/Offline), Impact Level (Critical/Medium/Low) |
| `Toast` | Notifikasi in-app (success, error, info) |
| `EmptyState` | Placeholder saat belum ada data |
| `Pagination` | Navigasi halaman untuk list panjang |

---

## 4. Interaction & Micro-Animations

| Interaction | Animation |
|-------------|-----------|
| Sidebar collapse/expand | Smooth width transition (300ms ease) |
| Card hover | Subtle lift shadow + border glow |
| Page transition | Fade-in (200ms) |
| Stat card number | Count-up animation on load |
| Diff line highlight | Left border slide-in |
| Toast notification | Slide in from top-right, auto-dismiss |
| Modal open | Scale from 0.95 → 1.0 + backdrop fade |
| Status badge pulse | Gentle pulse for "syncing" state |
| Heatmap cell hover | Tooltip with date & change count |
| Rollback confirmation | Red pulse border on confirm button |

---

## 5. Responsive Behavior

| Breakpoint | Layout |
|------------|--------|
| `≥1280px` (Desktop) | Sidebar expanded + 12-col grid |
| `1024-1279px` (Tablet landscape) | Sidebar icons-only + 8-col grid |
| `768-1023px` (Tablet portrait) | Sidebar hidden (hamburger) + stack layout |
| `<768px` (Mobile) | Full stack, diff viewer switches to unified-only mode |

---

## 6. Proposed Tech Stack

| Layer | Technology | Alasan |
|-------|-----------|--------|
| Frontend Framework | **Vite + React** | Fast HMR, modern bundling |
| Styling | **Vanilla CSS** (CSS Variables + BEM) | Kontrol penuh, sesuai guideline |
| Diff Engine (FE) | **diff-match-patch** atau **jsdiff** | Library JS untuk visual diffing |
| Code Highlighting | **Prism.js** atau custom RouterOS highlighter | Syntax highlighting konfigurasi |
| Charts/Heatmap | **Chart.js** atau custom SVG | Untuk heatmap & stat visualisasi |
| Icons | **Lucide Icons** | Modern, consistent icon set |
| Backend | **Python (FastAPI)** | Async, cepat, cocok untuk SSH/API calls |
| Database | **PostgreSQL** | Menyimpan snapshots, metadata, audit trail |
| SSH Library | **Paramiko** (Python) | Koneksi SSH ke MikroTik |
| MikroTik API | **routeros-api** (Python) | Alternatif koneksi via API |
| Background Jobs | **Celery + Redis** | Scheduled polling, async tasks |

---

## 7. Verification Plan

### Browser-Based Visual Testing
1. Buka aplikasi di browser → verifikasi semua halaman ter-render dengan benar
2. Navigasi ke setiap route → pastikan tidak ada 404 atau blank page
3. Resize browser → verifikasi responsive breakpoints
4. Klik semua interactive elements → pastikan hover, click, transition berjalan

### Manual Verification (User)
1. Review wireframe / mockup di atas — apakah flow sudah sesuai kebutuhan?
2. Apakah ada fitur yang kurang atau perlu ditambah?
3. Apakah prioritas fitur sudah benar? (MVP vs nice-to-have)

---

## 8. Implementation Phases

### Phase 1 — MVP (Completed)
- [x] Dashboard dengan stat cards dan recent changes
- [x] Device list & detail (overview, live config)
- [x] Config snapshot storage & history
- [x] **Diff Viewer** (side-by-side) — fitur utama
- [x] Basic Change Log
- [x] GitHub Light & Dark Theme Toggle

### Phase 2 — Alert & Rollback (Current Focus)
- [ ] **Alerts Page (`/alerts`)**
  - Tab Alert History (riwayat pengiriman notifikasi)
  - Tab Alert Rules (CRUD aturan notifikasi berdasarkan kategori/impact)
  - Tab Notification Channels (Telegram, Email, Webhook setup)
- [ ] **Rollback Center (`/rollback`)**
  - Wizard-style UI (4 steps: Select Device -> Select Snapshot -> Preview Diff -> Confirm)
  - Fitur auto-backup checkbox sebelum execute
  - Konfirmasi ketik "ROLLBACK" untuk safety
- [ ] **Settings Page (`/settings`)**
  - General settings (Language, Timezone, Retention)
  - Sub-tabs for Scheduler, User Management, Syslog Config

### Phase 3 — Advanced
- [ ] Syslog trigger (real-time change detection)
- [ ] Heatmap visualization
- [ ] Export reports (CSV/PDF)
- [ ] User management & RBAC
- [ ] Incremental backup / Git backend storage

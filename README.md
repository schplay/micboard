# Micboard

A desktop application for live-show audio operators that combines wireless microphone monitoring, Planning Center Online integration, and a network-accessible stage display — all in a single Electron app.

---

## Overview

Micboard is designed for church and event production teams who need to:

- **Monitor wireless mic telemetry** (battery level, RF signal strength, dropout alerts) in real time
- **Import scheduled team members** from Planning Center Online and assign them to physical microphones
- **Push channel names** to a Behringer X32 or Wing audio console automatically
- **Display a stage display** on any screen — or on any device on the network via a browser

```
Wireless Receivers ──► Micboard (Electron) ──► Stage Display (built-in window)
                             │                         │
                             ▼                         ▼
                    Behringer X32/Wing         External Browser
                    (channel name push)        (any device on LAN)
```

---

## Requirements

- **Node.js** 18 or higher
- **npm** 8 or higher
- Windows, macOS, or Linux

---

## Development Setup

```bash
# Clone the repository
git clone https://github.com/your-org/micboard.git
cd micboard

# Install dependencies
npm install

# Start the app in development mode (hot-reload enabled)
npm run dev
```

The Electron window opens automatically. The dev server also serves the renderer at `http://localhost:5173`.

### Building for Production

```bash
# Compile and package everything
npm run build

# Then start the built app
npm start
```

---

## External Stage Display

When the app is running, the internal web server starts automatically on port **49200** (configurable in Settings). Any device on the same network can open a browser and navigate to:

```
http://<your-machine-ip>:49200/#stage
```

The browser display mirrors the main stage display window and updates in real time via WebSocket. If port 49200 is already in use, the app automatically tries the next available port and saves it.

> **Tip:** On Windows, find your IP with `ipconfig`. On macOS/Linux, use `ifconfig` or check System Preferences → Network.

---

## Features

### 1 — Settings

**Settings → Planning Center Online**

Paste your PCO Personal Access Token credentials:
- **Application ID** and **Secret** from [api.planningcenter.com/oauth/applications](https://api.planningcenter.com/oauth/applications)

**Settings → External Stage Display Port**

Set the TCP port for the built-in web server. Default is `49200`. The app restarts the server immediately when saved; if the port is occupied it auto-advances to the next free port.

---

### 2 — Wireless Mic Devices

Add and manage your wireless microphone receivers.

| Brand | Protocol | Default Port | Notes |
|---|---|---|---|
| **Shure** | TCP | 2202 | Axient Digital, ULXD, QLXD4 |
| **Sennheiser** (legacy) | TCP/UDP | 53212 | EW-D, SpeechLine legacy (SSCv1) |
| **Sennheiser** (modern) | HTTPS REST | 443 | EW-DX, evolution wireless G4 (SSCv2) |

**Adding a device:**
1. Click **Wireless Mics** in the sidebar → **Add Manually** or **Auto-Discover**
2. Enter a friendly name, IP address, and receiver channel count
3. The app connects immediately and starts streaming telemetry

**Auto-Discovery** scans the local network for mDNS-advertised Shure and Sennheiser receivers (requires mDNS/Bonjour support on the receiver).

---

### 3 — Audio Consoles

Add your Behringer X32 or Wing so Micboard can push channel names when you confirm service assignments.

| Console | Protocol | Port |
|---|---|---|
| **Behringer X32** | OSC/UDP | 10023 |
| **Behringer Wing** | OSC/UDP + TCP | 2223 / 2222 |

**Adding a console:**
1. Click **Consoles** → **Add Console**
2. Select brand, enter the IP address and a name
3. The console is used automatically when you run a show

---

### 4 — Templates

Templates define the structure of your show: how many microphone slots you need, what each slot is called, which physical wireless receiver channel it maps to, and which console channel it updates.

**Creating a template:**
1. Click **Templates** → **Create Template**
2. Give the template a name (e.g., "Sunday Morning Main Stage")
3. Click **Add Slot** for each microphone position:
   - **Label** — the role name (e.g., "Worship Leader", "Acoustic Guitar")
   - **Device** + **Channel** — the physical wireless receiver and its channel number
   - **Console Channel** — the X32/Wing channel index to rename when the show starts
4. Click **Save**

Multiple templates can be created for different room configurations.

---

### 5 — People

Maintain a local roster with optional profile photos for anyone not managed in Planning Center.

1. Click **People** → **Add Person**
2. Enter the person's name and optionally upload a photo
3. Local people appear in the Run Show assignment dropdowns alongside PCO-imported people

Profile photos appear as full-card background images on the stage display.

---

### 6 — Run Show (Main Workflow)

This is the primary workflow for running a live service.

#### Step 1 — Select Template
Choose which template to use for the current event.

#### Step 2 — Planning Center Online (optional)
If PCO credentials are configured, select a **Service Type** and an **upcoming Plan** to automatically import the scheduled team members and their positions. You can skip this step if you prefer manual assignments.

- Service types are listed with their full folder path (e.g., `Sundays > First Service`)
- Scheduled people include Confirmed, Unconfirmed, and Accepted statuses
- Declined team members are excluded

#### Step 3 — Assign Microphones
Map each template slot to a person. The dropdown shows:
- PCO-imported assignments: `Position — Person Name`
- Local People roster

If a PCO plan was loaded, Micboard will attempt to auto-match positions by comparing slot labels to position names (partial string match).

You can manually override any slot by selecting from the dropdown.

#### Confirm / Start
Two options at the bottom:

| Button | What it does |
|---|---|
| **Push to Console & Start** | Writes channel names to the Behringer console AND opens the stage display |
| **Start View Only** | Opens the stage display without touching the console |

Both buttons sync the current assignments to the external web server so browser-based displays update immediately.

---

### 7 — Stage Display

The stage display shows a full-screen grid of mic cards, one per template slot.

Each card shows:
- **Person's photo** as a full-card background (from PCO profile or local upload)
- **Person's name** (large, at the bottom)
- **Role/position label** (smaller, beneath the name)
- **Battery level** icon and bar count
- **RF signal / status** indicator (ON / OFF / dropout alert)
- **Red border + warning icon** on dropout

The stage display window can be dragged to a secondary monitor for performers or stage crews.

**External browser stage display** updates live via WebSocket — no page refresh needed. The last set of assignments is persisted to disk, so if the app restarts before the next show, the display reloads the previous state automatically.

---

## Project Structure

```
micboard/
├── src/
│   ├── main/               # Electron main process
│   │   ├── index.ts        # App entry point, window creation, web server boot
│   │   ├── ipc.ts          # IPC handler registration
│   │   ├── server.ts       # Express + WebSocket server (external stage display)
│   │   ├── DeviceManager.ts
│   │   ├── ConsoleManager.ts
│   │   ├── db/
│   │   │   └── store.ts    # JSON file persistence layer
│   │   ├── drivers/
│   │   │   ├── shure/      # Shure TCP driver
│   │   │   └── sennheiser/ # Sennheiser SSCv1 + SSCv2 drivers
│   │   ├── console/
│   │   │   ├── x32.ts      # Behringer X32 OSC driver
│   │   │   └── wing.ts     # Behringer Wing OSC/TCP driver
│   │   └── pco/
│   │       └── client.ts   # Planning Center Online API client
│   ├── preload/            # Electron context bridge (exposes window.api)
│   ├── renderer/           # React + Vite frontend
│   │   └── src/
│   │       ├── views/      # UI pages (Run, Stage Display, Devices, etc.)
│   │       ├── components/ # Layout, shared components
│   │       └── store/      # Zustand state management
│   └── shared/
│       └── types.ts        # TypeScript interfaces shared across main/renderer
├── out/                    # Compiled output (generated by npm run build)
└── package.json
```

---

## Data Persistence

All configuration is stored in a JSON file at:

| Platform | Path |
|---|---|
| Windows | `%APPDATA%\micboard\micboard_data.json` |
| macOS | `~/Library/Application Support/micboard/micboard_data.json` |
| Linux | `~/.config/micboard/micboard_data.json` |

This file contains devices, consoles, templates, people, settings, and the last confirmed stage layout. It can be backed up and restored manually.

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the app in development mode with hot reload |
| `npm run build` | Compile all processes and bundle the renderer |
| `npm start` | Launch the compiled Electron app |
| `npm run typecheck` | Run TypeScript type checking without building |
| `npm run lint` | Run ESLint across the project |
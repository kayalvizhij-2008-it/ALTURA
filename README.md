# ALTURA
### Intelligent Business Recovery & Resilience Platform

**Turning business disruptions into informed recovery decisions.**

**Live demo:** <https://altura-eight.vercel.app>

ALTURA is an intelligent business recovery platform designed to help businesses prepare for unexpected disruptions, understand their operational risks, identify alternative resources and develop practical recovery strategies.

When unexpected events affect business operations, finding the right alternative and deciding what to recover first can be difficult. ALTURA brings these decisions together in one platform, helping businesses explore possible solutions while considering their resources, operational dependencies and available budget.

---

## Overview

Businesses depend on several connected resources, including suppliers, equipment, employees, infrastructure and transportation. When one of these resources becomes unavailable, the impact can spread across multiple operations.

ALTURA aims to make this process easier by providing a structured way to understand disruptions, examine their impact and explore recovery possibilities.

Rather than only showing risks, the platform focuses on helping businesses decide what they can do next.

## Key Features

### 01. Business Risk Analysis
Identify possible disruptions and understand how they may affect different business operations.

### 02. Operational Dependency Mapping
Visualise relationships between business activities, suppliers, equipment and essential resources.

### 03. Alternative Resource Identification
Explore alternative suppliers, equipment and resources when existing options become unavailable.

### 04. Intelligent Recovery Planning
Develop structured recovery plans based on the disruption, operational requirements and available resources.

### 05. Budget-Aware Decisions
Compare recovery alternatives while considering financial limitations and estimated costs.

### 06. Scenario Simulation
Explore different disruption scenarios and understand their possible effects on business operations.

### 07. Recovery Prioritisation
Identify important operations and organise recovery activities according to their importance and dependencies.

---

## How ALTURA Works

```text
       BUSINESS INFORMATION
                |
                v
        RISK IDENTIFICATION
                |
                v
      DEPENDENCY ANALYSIS
                |
                v
     RESOURCE AVAILABILITY
                |
                v
      ALTERNATIVE DISCOVERY
                |
                v
       RECOVERY EVALUATION
                |
                v
       BUDGET CONSIDERATION
                |
                v
        RECOVERY PLAN
                |
                v
       ACTIONABLE INSIGHTS
```

The platform follows a structured process to convert business information into useful recovery recommendations.

---

## Real-World Example

**Scenario: A business affected by a major supplier disruption.**

Imagine a small manufacturing company whose primary supplier suddenly becomes unavailable.

This can affect production schedules, customer deliveries and operating costs.

ALTURA helps the business explore the situation by:

- Identifying the affected supplier.
- Understanding which operations depend on that supplier.
- Exploring possible alternative resources.
- Comparing available recovery options.
- Considering estimated costs.
- Organising the recovery process based on operational priorities.

The aim is to help businesses make better-informed recovery decisions instead of relying entirely on manual planning.

---

## System Architecture

The proposed platform is organised into the following components:

| Component | Responsibility |
|---|---|
| Frontend | User interface and interactive dashboard |
| Backend | Application logic and API services |
| Risk Analysis | Identifies potential operational risks |
| Dependency Engine | Maps business resource relationships |
| Alternative Discovery | Evaluates possible replacement resources |
| Recovery Engine | Develops recovery strategies |
| Database | Stores business information and recovery records |

---

## Technology Stack

The technology stack can be adapted to the final implementation.

| Technology | Purpose |
|---|---|
| React / Next.js | Frontend development |
| TypeScript | Type-safe application development |
| Tailwind CSS | Interface styling |
| Python | Backend and analysis |
| FastAPI | Backend API development |
| PostgreSQL | Database management |
| AI/ML | Intelligent analysis and recommendations |
| Data Visualisation | Recovery insights and dependency mapping |

---

## Project Structure

```text
ALTURA/
│
├── frontend/
│   ├── components/
│   ├── pages/
│   ├── dashboard/
│   ├── services/
│   └── assets/
│
├── backend/
│   ├── api/
│   ├── models/
│   ├── services/
│   ├── analysis/
│   └── recovery/
│
├── database/
│
├── docs/
│
├── README.md
└── package.json
```

*The structure above is illustrative and should be adjusted to match the actual repository.*

---

## Applications

ALTURA can be explored across different business environments:

- Small and medium-sized businesses.
- Manufacturing industries.
- Retail businesses.
- Supply chain operations.
- Logistics and transportation.
- Food and hospitality businesses.
- Organisations dependent on critical resources.

---

## Expected Benefits

- Better understanding of operational disruptions.
- Improved recovery planning.
- Identification of alternative resources.
- More informed budget decisions.
- Better prioritisation of essential operations.
- Reduced dependence on manual recovery planning.

---

## Future Scope

ALTURA can be expanded with:

- Real-time disruption monitoring.
- Predictive risk assessment.
- Geographic risk visualisation.
- Automated supplier discovery.
- Advanced recovery simulations.
- Integration with external business platforms.
- Industry-specific recovery models.
- Continuous monitoring of business resilience.

---

## Installation and Setup

Clone the repository:

```bash
git clone https://github.com/kayalvizhij-2008-it/ALTURA.git
cd ALTURA
```

Install dependencies and start the app (requires Node.js 18 or newer):

```bash
npm install
npm run dev
```

Open <http://127.0.0.1:5173>.

Other scripts:

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build for production (`dist/`) |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | Run TypeScript checks only |
| `npm test` | Run the rule engine and helper tests (Vitest) |

### Current implementation

The current version is a front-end prototype. It uses React 18, TypeScript, Vite, Tailwind CSS, Three.js (React Three Fiber), GSAP, Framer Motion, React Flow and Recharts. All logic runs in the browser with mock data. The deterministic rule engine lives in `src/lib/engine.ts`.

An optional FastAPI wrapper lives in `backend/`. It runs the same rules as the browser engine. See [backend/README.md](backend/README.md). The front end does not need it.

### Feature notes

- **Saved state**: budget, stress events, substitutions, cost overrides, language and snapshots are kept in `localStorage` under `altura:state:v1`.
- **Offline (PWA)**: `public/sw.js` caches the app shell and assets. A production build works offline after the first visit. `public/manifest.webmanifest` adds install support.
- **Document reading**: the Crisis Scanner reads `.txt`, `.csv`, `.json` and `.md` files inside the browser. Photos and PDFs use a simulated read unless `VITE_OCR_ENDPOINT` points to an OCR service.
- **Rain outlook**: the scanner shows a live 3-day rain forecast from Open-Meteo (no API key). The rules do not use it automatically.
- **Share links**: Reports can copy a link that stores the current scenario in the URL hash. Opening it applies the scenario.
- **PDF**: use **Print / PDF** in Reports. Print styles hide the dashboard frame.
- **Scenario Compare** and **Cost Catalogue**: compare two saved scenarios side by side, and edit cost estimates with your own quotes.
- **Tamil (beta)**: Settings switches headings and navigation to Tamil. Missing labels stay in English.
- **Accessibility**: skip link, keyboard-friendly drawer, labelled charts and reduced-motion support.
- **Performance**: the 3D scenes load only on wide screens with WebGL, after idle time, and not in lite mode.

### Demo walkthrough

1. Open the landing page and select **Launch demo**.
2. **Crisis Scanner**: upload a `.txt` file with words like `flood`, `oven` and `Rs. 1,80,000`. Check that the profile fields fill. Confirm the budget.
3. **Stress Tester**: switch on `Partner restaurant down`. The Partner restaurant plan becomes infeasible.
4. **Scenario Compare**: save the current scenario. Change the budget, then save again. Compare both.
5. **Reports**: copy the share link, or select **Print / PDF**.

### Backend (optional)

```bash
python backend/altura_engine.py
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --port 8000
```

### Deploy on Vercel

1. Import <https://github.com/kayalvizhij-2008-it/ALTURA> at <https://vercel.com/new>.
2. Framework preset: **Vite**. Root directory: `./`.
3. Build command: `npm run build`. Output directory: `dist`.
4. No environment variables are needed.
5. Deploy.

Settings are stored in `vercel.json`. Vercel serves static front ends. A future FastAPI backend would need a separate Python host.

---

## Team

**Team INNOVNEXA** · Chennai Institute of Technology · Theme 04

Developed as an innovation project focused on making business recovery planning more accessible and practical.

---

## Our Vision

We believe businesses should be better prepared to handle unexpected challenges.

ALTURA aims to bring risk understanding, resource alternatives and recovery planning together to help businesses make informed decisions when disruptions occur.

**ALTURA — Understand the disruption. Find the alternative. Plan the recovery.**

---

*Building smarter and more resilient businesses.*

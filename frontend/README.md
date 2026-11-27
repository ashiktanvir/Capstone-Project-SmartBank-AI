================================================================================
SmartBank AI — Commercial Digital Banking Platform
================================================================================

SmartBank AI is a full-stack commercial digital banking platform built with Django REST Framework, React (Vite), Redux Toolkit (RTK Query), and Google Gemini AI. Designed to mirror real-world retail and SME banking operations, it delivers multi-account management (SB- Savings & CA- Current), atomic fund transfers with minimum balance reserves, digital account statements with TXN- reference tracking, end-to-end loan origination and disbursement, and an AI-powered Loan Advisor inside a responsive light/dark interface.

--------------------------------------------------------------------------------
KEY FEATURES
--------------------------------------------------------------------------------

1. Multi-Account Onboarding & Management
   - Supports Savings Accounts (SB- prefix, 4.50% p.a., 500 BDT minimum balance reserve) and Current Accounts (CA- prefix, 0.00% transactional, 1,000 BDT minimum balance reserve).
   - Allows customers to hold and switch between multiple accounts seamlessly from the Dashboard, Transfer, and Statement views.
   - Enforces minimum opening deposits and locks account balances as read-only post-creation in Django Admin to preserve ledger integrity.

2. Atomic Inter-Account Fund Transfers
   - Executes real-time transfers between active SmartBank accounts using database transactions (@transaction.atomic).
   - Validates recipient accounts, blocks self-transfers, enforces minimum reserve holds, generates unique TXN-XXXXXXXX reference numbers, and triggers debit/credit notifications.

3. Digital Account Statements
   - Date-filtered transaction ledger with quick-range presets (Last 7 Days, Last 30 Days, Last 90 Days).
   - Real-time reconciliation of Total Inflow (Credits), Total Outflow (Debits), and Current Available Balance.
   - Displays TXN- reference badges per transaction alongside multi-account switching and Print / PDF Export.

4. Loan Origination & Admin Disbursement
   - Interactive loan catalog and application workflow with real-time monthly EMI calculation.
   - Role-based officer queue (/admin-panel) for reviewing, approving, or rejecting applications with automated principal disbursement into the customer's account.

5. Gemini AI Loan Advisor
   - Integrates the Google GenAI SDK to provide tailored loan product recommendations, EMI affordability analysis, required document checklists, and persistent advisory history.

--------------------------------------------------------------------------------
TECH STACK
--------------------------------------------------------------------------------

Backend:
- Python, Django, Django REST Framework
- djangorestframework-simplejwt, django-cors-headers
- Google GenAI SDK (google-genai)
- PostgreSQL

Frontend:
- React, Vite
- Redux Toolkit (@reduxjs/toolkit / RTK Query)
- React Router, Tailwind CSS, Lucide Icons

--------------------------------------------------------------------------------
PROJECT STRUCTURE
--------------------------------------------------------------------------------

SmartBank-AI/
├── backend/
│   ├── accounts/          # Custom user model, customer KYC profiles, JWT auth
│   ├── banking/           # Accounts (SB-/CA-), atomic transfers, ledger statements
│   ├── loans/             # Loan products, applications, officer approval & disbursement
│   ├── ai_assistant/      # Gemini AI Loan Advisor service & history endpoints
│   ├── smartbank/         # Django settings, URL routing, ASGI/WSGI config
│   ├── .env.example       # Environment variable template
│   ├── manage.py
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── components/    # Navbar, Footer, ThemeToggle, ProtectedRoute
    │   ├── pages/         # Landing, Login, Register, Dashboard, Transfer, Statement, AIAdvisor, AdminPanel
    │   ├── services/      # RTK Query API slice (smartBankApi.js)
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    └── vite.config.js

--------------------------------------------------------------------------------
GETTING STARTED
--------------------------------------------------------------------------------

Prerequisites:
- Python 3.10+
- Node.js 18+ and npm
- A Google Gemini API key

Step 1: Backend Setup
  cd backend
  python -m venv venv
  source venv/bin/activate        # On Windows: venv\Scripts\activate
  pip install -r requirements.txt

Create a .env file inside backend/:
  SECRET_KEY=your-django-secret-key
  DEBUG=True
  GEMINI_API_KEY=your-google-gemini-api-key

Run migrations, create a superuser, and start the Django server:
  python manage.py migrate
  python manage.py createsuperuser
  python manage.py runserver

The backend API runs at http://127.0.0.1:8000 and Django Admin at http://127.0.0.1:8000/admin/.

Step 2: Frontend Setup (in a new terminal window)
  cd frontend
  npm install
  npm run dev

Open http://localhost:5173 in your browser.

--------------------------------------------------------------------------------
CORE API ENDPOINTS
--------------------------------------------------------------------------------

POST   /api/auth/register/                   Register a customer and initialize a Savings or Current account
POST   /api/auth/login/                      Obtain JWT access and refresh tokens
GET    /api/auth/profile/                    Retrieve authenticated user profile and role
GET    /api/accounts/                        List all active accounts (SB- / CA-) for the logged-in customer
POST   /api/accounts/<id>/transfer/          Execute an atomic fund transfer with reserve validation
GET    /api/accounts/<id>/statement/         Fetch date-filtered transaction ledger for a specific account
GET    /api/loans/products/                  Browse available loan tiers and APR rates
POST   /api/loans/applications/              Submit a new loan application
PATCH  /api/loans/applications/<id>/review/  Admin approve/reject loan and disburse funds
POST   /api/ai/recommend/                    Generate and save a Gemini AI loan recommendation

--------------------------------------------------------------------------------
SECURITY & LEDGER INTEGRITY
--------------------------------------------------------------------------------

- JWT Authentication & Role Guards: Customer routes (/dashboard, /transfer, /statement, /ai-advisor) and officer routes (/admin-panel) are protected on both the API and React Router levels.
- Atomic Ledger Consistency: Every balance change (opening deposit, inter-account transfer, loan disbursement) creates an immutable Transaction record with a TXN- reference and updated balance_after.

--------------------------------------------------------------------------------
LICENSE
--------------------------------------------------------------------------------

Developed for educational and portfolio demonstration purposes.
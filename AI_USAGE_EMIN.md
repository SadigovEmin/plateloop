# AI Usage Log — Emin

| Date / Member | Tool / Task | AI Contribution | Verification |
| :--- | :--- | :--- | :--- |
| Dec 24, 2026 / Emin | Gemini / Project analysis & branching plan | Mapped FoodRescue requirements (`M06–M09`, `FR04–FR08`, `B3`) to repository files and planned feature branches | Cross-checked against `WM1_Project2_Student_Instructions.pdf` and `PlateLoop_Team_Plan.pdf` |
| Dec 25, 2026 / Emin | Gemini / Pricing utilities, transaction API & `useTransactions` hook | Designed qəpik-to-AZN helpers, REST API service wrappers using `apiRequest`, and `useTransactions` custom hook | Verified endpoint routes, query params, and response shapes against `backend/src/transactions.js` and `openapi.js`; tested with ESLint and live API |

| Dec 25, 2026 / Emin | Gemini / Reservation form & summary design | Planned `ReservationForm.jsx` and `ReservationSummary.jsx` validation rules, two-step confirmation flow, and backend payload mapping (`M06`, `FR04–FR07`) | Checked payload fields and error codes (`INSUFFICIENT_CAPACITY`, `AVAILABILITY_EXPIRED`) against `backend/src/transactions.js` and `openapi.js` |
| Dec 25, 2026 / Emin | Gemini / ReservationForm & ReservationSummary components | Built controlled reservation form with pickup-window validation, live AZN total/savings preview, pre-submission summary, duplicate-submit lock, and authoritative backend price confirmation (`M06`, `FR04–FR07`) | Verified against `backend/src/transactions.js` (`POST /transactions`), `Message.jsx`, and `forms.css` |
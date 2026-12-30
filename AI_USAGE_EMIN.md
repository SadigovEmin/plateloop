# AI Usage Log — Emin

| Date / Member | Tool / Task | AI Contribution | Verification |
| :--- | :--- | :--- | :--- |
| Dec 24, 2026 / Emin | Gemini / Project analysis & branching plan | Mapped FoodRescue requirements (`M06–M09`, `FR04–FR08`, `B3`) to repository files and planned feature branches | Cross-checked against `WM1_Project2_Student_Instructions.pdf` and `PlateLoop_Team_Plan.pdf` |
| Dec 25, 2026 / Emin | Gemini / Pricing utilities, transaction API & `useTransactions` hook | Designed qəpik-to-AZN helpers, REST API service wrappers using `apiRequest`, and `useTransactions` custom hook | Verified endpoint routes, query params, and response shapes against `backend/src/transactions.js` and `openapi.js`; tested with ESLint and live API |

| Dec 25, 2026 / Emin | Gemini / Reservation form & summary design | Planned `ReservationForm.jsx` and `ReservationSummary.jsx` validation rules, two-step confirmation flow, and backend payload mapping (`M06`, `FR04–FR07`) | Checked payload fields and error codes (`INSUFFICIENT_CAPACITY`, `AVAILABILITY_EXPIRED`) against `backend/src/transactions.js` and `openapi.js` |

| Dec 25, 2026 / Emin | Gemini / ReservationForm & ReservationSummary components | Built controlled reservation form with pickup-window validation, live AZN total/savings preview, pre-submission summary, duplicate-submit lock, and authoritative backend price confirmation (`M06`, `FR04–FR07`) | Verified against `backend/src/transactions.js` (`POST /transactions`), `Message.jsx`, and `forms.css` |

| Dec 30, 2026 / Emin | Gemini / Reset ReservationForm on account switch | Wrapped `ReservationFormContent` with a composite `key` (`listing.id` + `currentUser.id`) so inputs, review step, errors, and confirmation banners reset cleanly when switching accounts (`M01.05`) | Tested switching users mid-form and post-submission; verified `npm run lint` passes with 0 errors |

| Dec 30, 2026 / Emin | Gemini / Build Transactions page and TransactionCard component | Implemented `Transactions.jsx`, `TransactionCard.jsx`, CSS styling, and `/transactions` route/navbar integration with role-aware perspective tabs and account-switch state reset (`M07.01`, `M01.05`, `FR05`) | Tested consumer, provider, and dual-role accounts, empty states, and account switching; verified `npm run lint` passes |

| Dec 31, 2026 / Emin | Gemini / Restrict savings calculation to completed transactions | Updated `totalSavedKopeks` in `Transactions.jsx` to count only `tx.status === "completed"` consumer collections per FoodRescue rules (`FR10`, `M07.06`) and updated the summary card label | Verified `pending`/`confirmed`/`cancelled` reservations are excluded from Actual Savings while `completed` pickups are summed; ran `npm run lint` |
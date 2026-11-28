# RecurringFlex Frontend (React + Vite + Axios)

## Run
```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```
Backend must be running first (Eureka → user → payment → subscription → gateway).
The gateway URL comes from `.env` (`VITE_API_BASE_URL=http://localhost:8080`). The frontend only ever talks to the gateway.

## Prove every button hits the backend
1. Open the **Network log** bar at the bottom of the app: every real HTTP request appears with method, full URL, status, time, whether a Bearer token was sent. Click a row for request/response bodies.
2. Cross-check in browser DevTools → Network tab (same requests).
3. Cross-check in the service consoles (SQL lines, `[SUBSCRIPTION-SERVICE] Calling PAYMENT-SERVICE …`) and in MySQL.

## Integration table (inspected from code — not yet run against a live backend)
| Operation | UI action (file) | Method + endpoint (via :8080) | Backend method | Auth |
|---|---|---|---|---|
| Register | Register.jsx / Users.jsx create form | POST /api/users/register | UserController.register | public |
| Login | Login.jsx → AuthContext.login | POST /api/users/login | UserController.login | public |
| List users | Users.jsx, Dashboard | GET /api/users | UserController.listUsers | JWT |
| View user | Users.jsx "View" | GET /api/users/{id} | UserController.getUser | JWT |
| List / create plan | Plans.jsx | GET, POST /api/subscriptions/plans | SubscriptionController.getPlans / createPlan | JWT |
| Activate | Subscriptions.jsx form | POST /api/subscriptions/activate | SubscriptionController.activate → PaymentClient → PAYMENT-SERVICE | JWT |
| Renew | Subscriptions.jsx "Renew" | POST /api/subscriptions/{id}/renew | SubscriptionController.renew | JWT |
| Cancel | Subscriptions.jsx "Cancel" | POST /api/subscriptions/{id}/cancel | SubscriptionController.cancel | JWT |
| List / by user / by id | Subscriptions.jsx | GET /api/subscriptions, /user/{id}, /{id} | getAll / getByUser / getById | JWT |
| Payment history | Payments.jsx | GET /api/payments, /api/payments/subscription/{id} | PaymentController | JWT |
| Mock authorize | Payments.jsx form | POST /api/payments/authorize | PaymentController.authorize | JWT |
| Health | ApiStatus.jsx | GET /actuator/health (gateway) + 3 routed GETs | gateway actuator / controllers | health public, rest JWT |

Not in the backend (so not in the UI): update/delete user, update/delete plan, get payment by id.

## Demo script for failure path
Plans → create plan "Broken" with price 0 → Subscriptions → activate it → red 402 error appears, table refreshes and shows the subscription as CANCELLED (never ACTIVE); Payments shows a FAILED row.

## Troubleshooting
- "Cannot reach the API Gateway": gateway not running, wrong `.env`, or CORS blocked — check the DevTools console.
- 401 right after login: `jwt.secret` differs between api-gateway and user-service.
- 503 on one page only: that service isn't registered in Eureka (http://localhost:8761).
- Page shows old data after `.env` change: restart `npm run dev`.

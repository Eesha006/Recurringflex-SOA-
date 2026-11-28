# RecurringFlex Systems — PS009
### Recurring Revenue & Subscription Lifecycle Management Engine
**SOA Phase 1 — Rubrics 2 (Microservices + Eureka), 3 (JWT), 4 (API Gateway)**

---

# PART A — Architecture

```
                         POSTMAN / CLIENT
                                |
                                |  http://localhost:8080
                                v
                     +-----------------------+
                     |      API GATEWAY      |   :8080
                     |  Spring Cloud Gateway |
                     |  + Global JWT filter  |
                     +-----------+-----------+
                                 |
                     lb:// lookups through Eureka
                                 |
            +--------------------+--------------------+
            |                    |                    |
            v                    v                    v
    +---------------+   +-------------------+   +----------------+
    | USER-SERVICE  |   | SUBSCRIPTION-SVC  |   | PAYMENT-SERVICE|
    |    :8081      |   |      :8082        |   |     :8083      |
    | Spring Security|  |  lifecycle engine |   |   MOCK only    |
    | BCrypt + JWT   |  +---------+---------+   +--------+-------+
    +-------+--------+            |                      ^
            |                     |  POST /api/payments/ |
            |                     +----------------------+
            |                     |  authorize (RestTemplate + Eureka)
            |                     |
            v                     v                      v
    recurringflex_      recurringflex_          recurringflex_
      user_db          subscription_db             payment_db
            \                     |                      /
             \                    |                     /
              +-------------------+--------------------+
                                  |
                           +-------------+
                           |   EUREKA    |  :8761
                           +-------------+
```

**Request flow for a protected call**

```
Postman ──Bearer JWT──> Gateway :8080
                           │
                           ├─ no/invalid token ──> 401 Unauthorized (never reaches the service)
                           │
                           └─ valid token ──> adds X-User-Id + X-User-Email
                                              ──> lb://SUBSCRIPTION-SERVICE
                                                   └─> lb://PAYMENT-SERVICE
```

**Where is JWT validated? At BOTH layers, deliberately:**

| Layer | What it does | Why |
|---|---|---|
| **API Gateway** | Validates the signature + expiry of every request except `/api/users/register` and `/api/users/login`. Rejects with 401. Injects `X-User-Id` / `X-User-Email` downstream. | This is the *perimeter*. One filter protects all three microservices, so subscription-service and payment-service stay free of security boilerplate. |
| **User Service** | Has its own Spring Security filter chain + JWT filter. | Defence in depth. Even if your faculty bypasses the gateway and calls `localhost:8081/api/users/1` directly, it still returns 401. This is also where the token is *issued* and where BCrypt lives. |
| Subscription / Payment | No security dependency. | They are internal services. In a real deployment their ports would not be publicly exposed. Keeping them simple means fewer things to break during your demo. |

---

# PART B — Technology and versions

| Component | Version | Notes |
|---|---|---|
| Java | **17** | Also runs fine on 21 |
| Spring Boot | **3.3.4** | |
| Spring Cloud | **2023.0.3** | The release train that matches Boot 3.3.x |
| Spring Cloud Netflix Eureka | from train | Server + Client |
| Spring Cloud Gateway | from train | Reactive, `lb://` routing |
| Spring Data JPA / Hibernate | from Boot | `ddl-auto=update` |
| Spring Security | 6.3.x (from Boot) | BCryptPasswordEncoder |
| jjwt (JSON Web Token) | **0.12.6** | `jjwt-api`, `jjwt-impl`, `jjwt-jackson` |
| MySQL Connector | `com.mysql:mysql-connector-j` | version managed by Boot |
| Maven | 3.8+ | |

Nothing deprecated: no `WebSecurityConfigurerAdapter`, no `mysql:mysql-connector-java`, no old `Jwts.parser().setSigningKey()` API, no `@EnableEurekaClient` (removed in newer Spring Cloud).

---

# PART C — Project folder structure

```
recurringflex-soa/
│
├── eureka-server/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/recurringflex/eureka/EurekaServerApplication.java
│       └── resources/application.properties
│
├── api-gateway/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/recurringflex/gateway/
│       │   ├── ApiGatewayApplication.java
│       │   ├── config/CorsConfig.java
│       │   ├── filter/JwtAuthenticationGatewayFilter.java
│       │   └── util/JwtUtil.java
│       └── resources/application.properties
│
├── user-service/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/recurringflex/user/
│       │   ├── UserServiceApplication.java
│       │   ├── controller/UserController.java
│       │   ├── dto/{RegisterRequest,LoginRequest,LoginResponse,UserResponse,ApiMessage}.java
│       │   ├── entity/User.java
│       │   ├── exception/{ApiException,GlobalExceptionHandler}.java
│       │   ├── repository/UserRepository.java
│       │   ├── security/{JwtUtil,JwtAuthenticationFilter,SecurityConfig}.java
│       │   └── service/UserService.java
│       └── resources/application.properties
│
├── subscription-service/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/recurringflex/subscription/
│       │   ├── SubscriptionServiceApplication.java
│       │   ├── client/PaymentClient.java              <-- service-to-service call
│       │   ├── config/RestTemplateConfig.java
│       │   ├── controller/SubscriptionController.java
│       │   ├── dto/{PlanRequest,ActivateRequest,PaymentRequest,PaymentResponse,SubscriptionResponse}.java
│       │   ├── entity/{SubscriptionPlan,Subscription,SubscriptionStatus}.java
│       │   ├── exception/{ApiException,GlobalExceptionHandler}.java
│       │   ├── repository/{SubscriptionRepository,SubscriptionPlanRepository}.java
│       │   └── service/{SubscriptionService,SubscriptionExpiryScheduler}.java
│       └── resources/application.properties
│
├── payment-service/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/recurringflex/payment/
│       │   ├── PaymentServiceApplication.java
│       │   ├── controller/PaymentController.java
│       │   ├── dto/{PaymentRequest,PaymentResponse}.java
│       │   ├── entity/{Payment,PaymentStatus}.java
│       │   ├── exception/GlobalExceptionHandler.java
│       │   ├── repository/PaymentRepository.java
│       │   └── service/PaymentService.java
│       └── resources/application.properties
│
├── sql/
│   ├── 01_create_databases.sql
│   └── 02_verification_queries.sql
│
├── postman/
│   └── recurringflex-postman-collection.json
│
└── README.md
```

Each of the five folders is an **independent Maven project**. There is no parent aggregator, so you can open any one of them on its own.

---

# PART D–I — Source code

All source files are in the folders above, complete and ready to run. The key ones are called out here:

- **Eureka (D)** — `eureka-server/.../EurekaServerApplication.java` with `@EnableEurekaServer`, `register-with-eureka=false`.
- **User Service (E)** — `UserController` (register / login / `GET {id}`), `UserService` (BCrypt hashing, credential check, token issuing), `User` entity, `UserRepository`.
- **JWT Security (F)** — `security/JwtUtil.java` (HS256 generate + parse + validate), `security/JwtAuthenticationFilter.java` (`OncePerRequestFilter`), `security/SecurityConfig.java` (stateless, public vs protected matchers, 401 entry point, `BCryptPasswordEncoder` bean).
- **Payment Service (G)** — `PaymentService.authorize()` — deterministic mock: `amount > 0 → AUTHORIZED`, else `FAILED`. Every attempt is persisted.
- **Subscription Service (H)** — `SubscriptionService.activate()/renew()/cancel()`, `PaymentClient` (the cross-service HTTP call), `SubscriptionExpiryScheduler` (ACTIVE → EXPIRED sweep every 60s).
- **API Gateway (I)** — `filter/JwtAuthenticationGatewayFilter.java` (`GlobalFilter`, order `-1`), routes declared in `application.properties` with `lb://`.

### How the service-to-service communication works

`subscription-service` declares a `RestTemplate` annotated `@LoadBalanced`:

```java
@Bean
@LoadBalanced
public RestTemplate restTemplate(RestTemplateBuilder builder) { ... }
```

`PaymentClient` then calls:

```java
String url = "http://PAYMENT-SERVICE/api/payments/authorize";
restTemplate.postForObject(url, new PaymentRequest(subscriptionId, amount), PaymentResponse.class);
```

Note there is **no host and no port** in that URL. `PAYMENT-SERVICE` is the logical name payment-service registered under in Eureka. Spring Cloud LoadBalancer intercepts the call, asks Eureka for a live instance, and rewrites the URL to the real address (`localhost:8083`) at call time. If you started a second payment-service on another port, requests would be balanced between them with zero code changes. **This is the "services communicate with each other" evidence for Rubric 2.**

Both services print a line to the console on every call, so you can literally point at two terminals during the demo:

```
[SUBSCRIPTION-SERVICE] Calling PAYMENT-SERVICE at http://PAYMENT-SERVICE/api/payments/authorize for subscriptionId=1, amount=999.00
[PAYMENT-SERVICE] subscriptionId=1 amount=999.00 -> AUTHORIZED
[SUBSCRIPTION-SERVICE] PAYMENT-SERVICE responded: AUTHORIZED
```

---

# PART J — MySQL setup

Run once:

```sql
CREATE DATABASE IF NOT EXISTS recurringflex_user_db;
CREATE DATABASE IF NOT EXISTS recurringflex_subscription_db;
CREATE DATABASE IF NOT EXISTS recurringflex_payment_db;
```

Or from a terminal:

```bash
mysql -u root -p < sql/01_create_databases.sql
```

The connection strings already contain `createDatabaseIfNotExist=true`, so this step is belt-and-braces. Tables are generated by Hibernate on first startup.

### The ONLY thing you must change

In **three** files, replace `YOUR_PASSWORD` with your actual MySQL root password:

1. `user-service/src/main/resources/application.properties`
2. `subscription-service/src/main/resources/application.properties`
3. `payment-service/src/main/resources/application.properties`

```properties
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD     <-- change this line only
```

If your MySQL runs on a port other than 3306, or your user isn't `root`, change those too. Nothing else needs editing. No password is hardcoded anywhere in Java.

**Optional but recommended for a graded project** — keep the password out of the file entirely by using an environment variable:

```properties
spring.datasource.password=${MYSQL_PASSWORD}
```

then `export MYSQL_PASSWORD=yourpass` (Linux/Mac) or `set MYSQL_PASSWORD=yourpass` (Windows) before running.

---

# PART K — Configuration files (what each one says)

**eureka-server** — port 8761, does not register with itself, self-preservation off so dead services disappear fast during a demo.

**api-gateway** — port 8080, registers with Eureka, holds the shared `jwt.secret`, and declares three routes:

```properties
spring.cloud.gateway.routes[0].uri=lb://USER-SERVICE
spring.cloud.gateway.routes[0].predicates[0]=Path=/api/users/**
spring.cloud.gateway.routes[1].uri=lb://SUBSCRIPTION-SERVICE
spring.cloud.gateway.routes[1].predicates[0]=Path=/api/subscriptions/**
spring.cloud.gateway.routes[2].uri=lb://PAYMENT-SERVICE
spring.cloud.gateway.routes[2].predicates[0]=Path=/api/payments/**
```

**user-service** — port 8081, `recurringflex_user_db`, `jwt.secret` + `jwt.expiration-ms=86400000` (24h).

**subscription-service** — port 8082, `recurringflex_subscription_db`, `payment.service.name=PAYMENT-SERVICE`, `subscription.expiry-check-ms=60000`.

**payment-service** — port 8083, `recurringflex_payment_db`.

> ⚠️ **CRITICAL:** `jwt.secret` in `api-gateway` and `user-service` must be **byte-for-byte identical**. If they differ, login succeeds but every protected request returns 401. This is the single most common mistake in this kind of project.

---

# PART L — How to run everything

### Prerequisites
- JDK 17+ (`java -version`)
- Maven 3.8+ (`mvn -version`)
- MySQL running (`mysql -u root -p`)

### Start order (this order matters)

```bash
# 0. Make sure MySQL is running, then create the databases
mysql -u root -p < sql/01_create_databases.sql

# 1. Eureka Server  — wait until you see "EUREKA SERVER STARTED"
cd eureka-server && mvn spring-boot:run

# 2. User Service (new terminal)
cd user-service && mvn spring-boot:run

# 3. Payment Service (new terminal)
cd payment-service && mvn spring-boot:run

# 4. Subscription Service (new terminal)
cd subscription-service && mvn spring-boot:run

# 5. API Gateway (new terminal)
cd api-gateway && mvn spring-boot:run
```

Five terminals, five commands. Give Eureka ~20 seconds before starting the rest, and give everything ~30 seconds after the last service before testing — Eureka registration is not instantaneous.

### Windows PowerShell one-liner per service
```powershell
cd eureka-server; mvn spring-boot:run
```

### Running from an IDE

**IntelliJ IDEA**
1. `File → Open` → select the `recurringflex-soa` folder.
2. IntelliJ detects five `pom.xml` files — accept "Load Maven Projects" for all.
3. Set Project SDK to 17 (`File → Project Structure → Project`).
4. Run each `*Application.java` main class via the green arrow, in the order above.
5. Tip: `Run → Edit Configurations → Compound` lets you make a single "Start All" configuration.

**Spring Tool Suite / Eclipse**
- `File → Import → Existing Maven Projects` → point at `recurringflex-soa` → tick all five.
- Right-click each project → `Run As → Spring Boot App`.

**VS Code**
- Install the *Extension Pack for Java* and *Spring Boot Extension Pack*.
- Open the `recurringflex-soa` folder; the Spring Boot Dashboard lists all five apps with a play button each.

### Building JARs instead
```bash
cd user-service && mvn clean package -DskipTests
java -jar target/user-service-1.0.0.jar
```

---

# PART M — Postman collection

File: `postman/recurringflex-postman-collection.json`

### How to import
1. Open Postman.
2. Click **Import** (top-left).
3. Drag the JSON file in, or **Upload Files** → select it → **Import**.
4. The collection **RecurringFlex SOA - PS009** appears in the sidebar.

### Variables (already defined at collection level)
| Variable | Initial value | Filled by |
|---|---|---|
| `baseUrl` | `http://localhost:8080` | you |
| `token` | *(empty)* | **auto-captured from TEST 2** |
| `userId` | *(empty)* | auto |
| `planId` | *(empty)* | auto |
| `subscriptionId` | *(empty)* | auto |
| `email` / `password` | `test@gmail.com` / `1234` | you |

To view or edit them: right-click the collection → **Edit** → **Variables** tab.

### The nice part
Every request has a test script attached. `TEST 2 - Login` automatically writes the JWT into `{{token}}`, and every later request sends `Authorization: Bearer {{token}}`. **You never have to copy-paste the token by hand.**

You can also run the entire suite at once: right-click the collection → **Run collection** → **Run RecurringFlex SOA**. You get a green pass/fail report — that screenshot alone is excellent rubric evidence.

---

# PART N — Postman testing sequence

Run in this order. All URLs go through the gateway on **8080** — you never touch 8081/8082/8083.

| # | Method | URL | Auth | Body |
|---|---|---|---|---|
| 1 | POST | `{{baseUrl}}/api/users/register` | none | `{"name":"Test User","email":"test@gmail.com","password":"1234"}` |
| 2 | POST | `{{baseUrl}}/api/users/login` | none | `{"email":"test@gmail.com","password":"1234"}` |
| 3 | GET | `{{baseUrl}}/api/users/1` | **none** | — |
| 3b | GET | `{{baseUrl}}/api/users/1` | `Bearer garbage.token` | — |
| 4 | GET | `{{baseUrl}}/api/users/1` | `Bearer {{token}}` | — |
| 5 | POST | `{{baseUrl}}/api/subscriptions/plans` | Bearer | `{"name":"Premium","price":999,"durationInDays":30}` |
| 6 | GET | `{{baseUrl}}/api/subscriptions/plans` | Bearer | — |
| 7 | POST | `{{baseUrl}}/api/subscriptions/activate` | Bearer | `{"userId":1,"planId":1}` |
| 8 | GET | `{{baseUrl}}/api/subscriptions/1` | Bearer | — |
| 8b | GET | `{{baseUrl}}/api/subscriptions/user/1` | Bearer | — |
| 8c | GET | `{{baseUrl}}/api/payments/subscription/1` | Bearer | — |
| 9 | POST | `{{baseUrl}}/api/subscriptions/1/renew` | Bearer | — |
| 10 | POST | `{{baseUrl}}/api/subscriptions/1/cancel` | Bearer | — |
| 11 | browser | `http://localhost:8761` | — | Eureka dashboard |
| 12 | — | everything above already went through `:8080` | — | Gateway proven |

### Where to copy the JWT (if doing it manually)

The login response looks like this:

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ0ZXN0QGdtYWlsLmNvbSIsInVzZXJJZCI6MSwiaWF0IjoxNzI3MTAwMDAwLCJleHAiOjE3MjcxODY0MDB9.aBcD...",
  "tokenType": "Bearer",
  "userId": 1,
  "email": "test@gmail.com",
  "name": "Test User"
}
```

Copy the **value of `token`** (without the quotes). In the next request go to the **Authorization** tab → Type: **Bearer Token** → paste. Or use the **Headers** tab: key `Authorization`, value `Bearer eyJhbGci...` (note the single space after `Bearer`).

---

# PART O — Expected responses

**1. Register — `201 Created`**
```json
{
  "message": "User registered successfully",
  "data": { "id": 1, "name": "Test User", "email": "test@gmail.com" }
}
```
Registering the same email twice → `409 Conflict`.

**2. Login — `200 OK`**
```json
{ "token": "eyJhbGciOiJIUzI1NiJ9...", "tokenType": "Bearer", "userId": 1, "email": "test@gmail.com", "name": "Test User" }
```
Wrong password → `401 Unauthorized`, `"Invalid email or password"`.

**3. Protected endpoint, no token — `401 Unauthorized`**
```json
{ "status": 401, "error": "Unauthorized", "message": "Missing or malformed Authorization header. Expected: Bearer <token>" }
```

**3b. Invalid token — `401 Unauthorized`**
```json
{ "status": 401, "error": "Unauthorized", "message": "Invalid or expired JWT token" }
```

**4. Protected endpoint, valid token — `200 OK`**
```json
{ "id": 1, "name": "Test User", "email": "test@gmail.com" }
```
(no password field — ever)

**5. Create plan — `201 Created`**
```json
{ "id": 1, "name": "Premium", "price": 999.00, "durationInDays": 30 }
```

**6. List plans — `200 OK`**
```json
[ { "id": 1, "name": "Premium", "price": 999.00, "durationInDays": 30 } ]
```

**7. Activate — `201 Created`**
```json
{
  "id": 1,
  "userId": 1,
  "planId": 1,
  "planName": "Premium",
  "startDate": "2026-09-21T10:15:30.123",
  "expiryDate": "2026-10-21T10:15:30.123",
  "status": "ACTIVE",
  "lastPaymentId": 1,
  "message": "Subscription ACTIVE. Payment authorized by PAYMENT-SERVICE (paymentId=1)"
}
```
If payment fails → `402 Payment Required`, and `GET /api/subscriptions/1` shows `CANCELLED`, **never `ACTIVE`**.

**8c. Payments for the subscription — `200 OK`**
```json
[ { "paymentId": 1, "subscriptionId": 1, "amount": 999.00, "status": "AUTHORIZED", "paymentDate": "2026-09-21T10:15:30.456", "message": "OK" } ]
```

**9. Renew — `200 OK`** — `expiryDate` jumps forward 30 days, status stays `ACTIVE`, a **new** `lastPaymentId` appears.

**10. Cancel — `200 OK`**
```json
{ "id": 1, "status": "CANCELLED", "message": "Subscription cancelled successfully" }
```

**11. Eureka dashboard** — `http://localhost:8761`, "Instances currently registered with Eureka":
```
API-GATEWAY            n/a (1)    UP (1) - 192.168.x.x:api-gateway:8080
PAYMENT-SERVICE        n/a (1)    UP (1) - 192.168.x.x:payment-service:8083
SUBSCRIPTION-SERVICE   n/a (1)    UP (1) - 192.168.x.x:subscription-service:8082
USER-SERVICE           n/a (1)    UP (1) - 192.168.x.x:user-service:8081
```

---

# PART P — Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `Web server failed to start. Port 8081 was already in use` | Old process still alive | **Windows:** `netstat -ano \| findstr :8081` then `taskkill /PID <pid> /F`. **Mac/Linux:** `lsof -ti:8081 \| xargs kill -9` |
| Eureka dashboard is empty | Services started before Eureka, or wrong `defaultZone` | Check `eureka.client.service-url.defaultZone=http://localhost:8761/eureka/` (trailing `/eureka/` matters). Restart in the documented order. Registration takes up to 30s. |
| `Access denied for user 'root'@'localhost'` | Wrong MySQL password | Fix `spring.datasource.password` in that service's `application.properties` |
| `Communications link failure` / `Connection refused :3306` | MySQL not running | Start MySQL service / XAMPP / `brew services start mysql` |
| `Unknown database 'recurringflex_user_db'` | DB not created | Run `sql/01_create_databases.sql`, or confirm `createDatabaseIfNotExist=true` is in the URL |
| Login works but every protected call is **401** | `jwt.secret` differs between gateway and user-service | Make the two lines **identical**. Copy-paste one into the other. |
| **401** with a token you just got | Extra space, missing `Bearer `, or quotes pasted around the token | Header must be exactly `Authorization: Bearer eyJhbGci...` |
| `WeakKeyException: The signing key's size is ... bits` | Secret shorter than 32 characters | Use a secret of at least 32 chars (the provided one is) |
| Gateway returns **404** | Path doesn't match any predicate | Paths must start `/api/users`, `/api/subscriptions`, `/api/payments`. Check spelling and the `routes[n]` index numbering (0,1,2 with no gaps). |
| Gateway returns **503 Service Unavailable** | Target service not registered yet | Open `http://localhost:8761` and confirm it's UP. Restart the service. |
| `Could not reach PAYMENT-SERVICE` on activate | payment-service down, or subscription-service started before it registered | Start payment-service first, wait 30s, then retry. Check `payment.service.name=PAYMENT-SERVICE` matches payment-service's `spring.application.name` (case-insensitive lookup, but keep it uppercase). |
| `UnknownHostException: PAYMENT-SERVICE` | `@LoadBalanced` missing on the RestTemplate bean | It is present in `RestTemplateConfig` — don't remove it |
| Maven: `Could not resolve dependencies` | Offline / corrupt local repo | `mvn clean install -U`, or delete `~/.m2/repository/org/springframework` and retry |
| Maven: `invalid target release: 17` | JDK too old | Install JDK 17+, set `JAVA_HOME`, `mvn -version` should show it |
| Spring Security prints a random password at startup | Normal for user-service, ignore | Our `SecurityConfig` overrides the default chain anyway |
| Browser CORS error | Only relevant if calling from a web app | `CorsConfig` in the gateway already allows all origins. Postman doesn't use CORS. |
| Tables not created | `ddl-auto` changed | Keep `spring.jpa.hibernate.ddl-auto=update` |

---

# PART Q — Faculty demonstration sequence (7–9 minutes)

**Before they arrive:** all five services already running, five terminals visible, Postman open with the collection imported, browser tab on `localhost:8761`, MySQL Workbench open.

| Time | Do this | Say this |
|---|---|---|
| 0:00 | Show the browser on `http://localhost:8761` | "Eureka service discovery. All four services — user, subscription, payment and the gateway itself — are registered and UP." |
| 0:45 | Show the five terminal windows | "Five independently deployable Spring Boot applications, each on its own port, each with its own database. This is the microservice separation." |
| 1:30 | **TEST 1** — register | "Registration goes to port 8080, the gateway, not to the user service directly. The client never knows the internal ports." |
| 2:00 | Switch to MySQL Workbench, `SELECT * FROM users;` | "The password is stored as a BCrypt hash, never plaintext." |
| 2:30 | **TEST 2** — login | "Credentials verified, and the user service signs a real HS256 JWT. Here's the payload — subject is the email, plus userId and an expiry claim." (paste the token into jwt.io if you want a flourish) |
| 3:15 | **TEST 3** — protected endpoint, no token | "401 Unauthorized. The gateway rejected this — it never even reached the user service." |
| 3:45 | **TEST 3b** — tampered token | "Also 401. The signature check fails, so a forged token is useless." |
| 4:15 | **TEST 4** — same endpoint with the token | "200 OK. Same URL, same method — the only difference is the Authorization header." |
| 4:45 | **TEST 5 + 6** — create and list plans | "Subscription plans: name, price, duration." |
| 5:15 | **TEST 7** — activate. **Point at the two terminals while it runs.** | "Watch subscription-service and payment-service. Subscription service resolves PAYMENT-SERVICE through Eureka — no hardcoded host or port — posts the amount, gets AUTHORIZED back, and only then flips the status to ACTIVE." |
| 6:00 | **TEST 8c** — payments for that subscription | "And here's the payment row persisted in a completely separate database. That's the inter-service call, proven from both ends." |
| 6:30 | *(optional)* Activate using the `BrokenPlan` (price 0) | "Payment fails, and the subscription does **not** become ACTIVE — it's cancelled and we return 402. Lifecycle integrity is preserved." |
| 7:00 | **TEST 9** — renew | "Expiry date extends by the plan duration, and a second payment is authorized." |
| 7:30 | **TEST 10** — cancel, then **TEST 8** to re-read | "Status is now CANCELLED. Full lifecycle: ACTIVE → renewed → CANCELLED, with EXPIRED handled automatically by a scheduled sweep once the expiry date passes." |
| 8:00 | Right-click collection → **Run collection** | "And the whole suite runs green end to end." |

**If you're short on time, the three must-show moments are:** the Eureka dashboard, the 401-then-200 pair, and the activate call with both terminals visible.

---

# PART R — Rubric evidence checklist

### RUBRIC 2 — Microservice Identification and Service Discovery

| Requirement | Evidence | Screenshot |
|---|---|---|
| Well-separated microservices | 5 independent Maven projects, 3 separate MySQL schemas | **S1** — IDE project tree showing all five |
| User Service | `user-service` on 8081 | **S2** — console "USER-SERVICE STARTED" |
| Subscription Service | `subscription-service` on 8082 | **S3** — console banner |
| Payment Service | `payment-service` on 8083 | **S4** — console banner |
| Eureka Service Discovery | `@EnableEurekaServer`, port 8761 | **S5** — `EurekaServerApplication.java` |
| Services register with Eureka | Dashboard lists all four as UP | **S6** — `localhost:8761` full "Instances currently registered" table ⭐ |
| Services communicate | `PaymentClient` → `http://PAYMENT-SERVICE/api/payments/authorize` | **S7** — `PaymentClient.java` source ⭐ |
| | Runtime proof | **S8** — both terminals side by side during activate ⭐ |
| | Persisted proof | **S9** — `SELECT * FROM payments;` in MySQL |
| Modular architecture | controller / service / repository / dto / entity layering | **S10** — expanded package tree of subscription-service |

### RUBRIC 3 — JWT Authentication

| Requirement | Evidence | Screenshot |
|---|---|---|
| User registration | `POST /api/users/register` → 201 | **S11** — Postman request + response |
| User login | `POST /api/users/login` → 200 | **S12** |
| JWT token generation | `JwtUtil.generateToken()` with HS256 | **S13** — `security/JwtUtil.java` |
| | Token in the response body | **S14** — login response with the token visible ⭐ |
| JWT validation | `JwtAuthenticationFilter` + gateway `GlobalFilter` | **S15** — both filter classes |
| Protected APIs | `SecurityConfig` matchers | **S16** — `SecurityConfig.java` |
| Unauthorized rejected | No token → 401 | **S17** — Postman showing 401 ⭐ |
| | Invalid token → 401 | **S18** — Postman showing 401 with a garbage token |
| Authenticated accepted | Valid token → 200 | **S19** — Postman showing 200 ⭐ |
| Secure implementation | BCrypt hashing | **S20** — `SELECT ... password FROM users` showing `$2a$10$...` ⭐ |
| | Secret externalised | **S21** — `jwt.secret` in application.properties, not in Java |

### RUBRIC 4 — API Gateway Configuration

| Requirement | Evidence | Screenshot |
|---|---|---|
| API Gateway exists | `api-gateway` on 8080 | **S22** — console "API GATEWAY STARTED" |
| Proper routing | Three `lb://` routes | **S23** — gateway `application.properties` routes block ⭐ |
| Gateway ↔ Eureka | `API-GATEWAY` listed on the dashboard | **S24** — Eureka dashboard (same as S6) |
| Client accesses via Gateway | Every Postman URL is `localhost:8080` | **S25** — Postman URL bar showing 8080 on a subscription call ⭐ |
| Route: User | `POST :8080/api/users/login` → 200 | **S26** |
| Route: Subscription | `GET :8080/api/subscriptions/plans` → 200 | **S27** |
| Route: Payment | `GET :8080/api/payments/subscription/1` → 200 | **S28** |
| Runnable & testable | Full collection run, all green | **S29** — Postman collection runner summary ⭐ |

⭐ = if you only have room for ten screenshots in your report, take these.

### One-line summary for your report

> RecurringFlex is implemented as five Spring Boot 3.3.4 / Spring Cloud 2023.0.3 applications. Three business microservices (user, subscription, mock payment) each own a separate MySQL schema and register with a Netflix Eureka server on 8761. A Spring Cloud Gateway on 8080 is the sole client entry point; it discovers services via `lb://` and enforces HS256 JWT authentication as a global filter, with the user service additionally validating tokens locally. Subscription activation and renewal invoke the payment service over Eureka-resolved REST, and a subscription only reaches ACTIVE status when payment authorization succeeds.

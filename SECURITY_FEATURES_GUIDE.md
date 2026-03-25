# FinEdge Security Features: Technical Deep Dive

This document explains the technical implementation of the advanced security features in the FinEdge Banking System. It is designed to help you explain exactly **where** in the code these features live and **how** the frontend and backend interact to make them work.

---

## 1. JSON Web Token (JWT) Authentication

**Backend Location:** 
- `auth-service/src/main/java/com/bms/auth/security/JwtUtil.java`
- `auth-service/src/main/java/com/bms/auth/service/AuthService.java`

**Frontend Location:** 
- `FinEdge_Frontend/src/app/services/auth.service.ts`
- `FinEdge_Frontend/src/app/interceptors/auth.interceptor.ts` (if configured), or header injection in `auth.service.ts`

**How it Works:**
1. **Creation:** After a successful login and OTP verification in `verifyLoginOtp()`, the backend `JwtUtil` class generates a cryptographic string containing the user's ID, Role, and an expiration time. This token is signed with a secret key.
2. **Storage:** The backend sends this token to the Angular frontend. Angular's `AuthService` stores it safely in the browser's `localStorage`.
3. **Usage:** Every time the frontend makes an API request to the backend (e.g., viewing transactions), it grabs the token from `localStorage` and attaches it to the HTTP Header as `Authorization: Bearer <token>`. 
4. **Validation:** The API Gateway and downstream microservices intercept the request, read the token, verify the secret signature, and allow the request to pass if the token is valid.

---

## 2. OTP (Two-Factor Authentication)

### Backend Implementation
**Location:** `auth-service/src/main/java/com/bms/auth/service/OtpService.java`

**How it Works:**
- Because this is a project environment (without paid SMS/Email APIs), we built a custom `OtpService`.
- When a user logs in or makes a transfer, `generateOtp()` creates a random 6-digit number and maps it to a unique `UUID` string.
- This mapping is saved in a thread-safe `ConcurrentHashMap` with a 5-minute expiry timestamp. The 6-digit code is printed directly to the Spring Boot console.
- **Garbage Collection:** A method annotated with `@Scheduled(fixedRate = 120000)` runs automatically every 2 minutes in the background to delete expired OTPs, preventing memory leaks.

### Frontend Implementation
**Location:** `FinEdge_Frontend/src/app/components/login/login.component.ts` (also in deposit, withdraw, and transfer components)

**How it Works (The 2-Step Flow):**
1. **Step 1:** The user submits their password. The frontend calls `/api/auth/customer/login`. Instead of returning a JWT, the backend returns `{ otpRequired: true, otpToken: "uuid-string" }`.
2. **Step 2:** Angular sets `otpStep = true`, which hides the password screen and shows the OTP input UI.
3. **Step 3:** The user reads the console, types the 6 digits, and clicks Verify. Angular sends the 6-digits alongside the `otpToken` to `/api/auth/verify-otp`. If it matches, the backend releases the JWT.

---

## 3. Account Locking (Anti-Brute Force Protection)

**Backend Location:** 
- `auth-service/src/main/java/com/bms/auth/service/AuthService.java`

**How it Works:**
- We use a thread-safe `ConcurrentHashMap<String, LoginAttemptInfo>` to track failed password attempts in memory for every username/CIF.
- **`recordFailedAttempt()`**: If a password doesn't match the database, this method increments the failure count by +1. If it hits 3, it sets a `lockedUntil` timestamp 15 minutes into the future.
- **`checkAccountLock()`**: This method runs at the very top of the login function. If the current time is before the `lockedUntil` timestamp, it instantly throws a `RuntimeException("Account is temporarily locked...")`, completely blocking the login attempt.
- **Frontend Interaction:** There is no special frontend code for this! The backend `@RestController` catches the `RuntimeException` and returns an HTTP `400 Bad Request` with `{ "error": "Account locked..." }`. The Angular UI simply catches that standard error format and displays the text in the red alert box.

---

## 4. Canvas-Based CAPTCHA

**Frontend Location:** 
- `FinEdge_Frontend/src/app/components/login/login.component.ts`

**How it Works:**
- This is a purely frontend, zero-dependency security check to stop automated bots from spamming the login API.
- We use an HTML5 `<canvas>` element referenced via Angular's `@ViewChild`.
- In the `generateCaptcha()` method, we generate 5 random alphanumeric characters (`A-Z`, `a-z`, `2-9`).
- **Visual Distortion:** Using the 2D Canvas API (`ctx`), we draw the characters with:
  - Random colors
  - Random rotation angles
  - Random font sizes
- **Visual Noise:** To trick OCR (Optical Character Recognition) bots, we draw 80 translucent dots, 4 random intersecting lines, and a thick bezier-curve strike-through line across the canvas.
- **Validation:** When the user clicks "Sign In", Angular checks if `captchaInput === captchaText`. If it doesn't match, the login is blocked entirely within the browser, and the backend is never contacted.


1. "Why aren't JWTs stored in the database?"
Your answer: "The whole point of using a JWT is to make the application stateless. If we stored the token in the database, the server would have to do a slow database lookup on every single API request to see if the token is valid. Instead, the backend simply checks the JWT's digital signature using its secret key. If the signature is valid, the backend trusts the data inside it without ever talking to the database."

2. "Isn't localStorage vulnerable to XSS attacks?"
Your answer: "Yes, you are 100% correct. If an attacker manages to inject malicious JavaScript into our site (an XSS attack), that script could easily read the token from localStorage and steal the user's session."

3. "So how would you fix that in a real enterprise application?"
Your answer: "In a production environment, instead of returning the JWT in the JSON body and having Angular save it to localStorage, the backend would attach the JWT as an HttpOnly Cookie. Because it is HttpOnly, JavaScript cannot read it, making it completely immune to XSS token theft. However, using Cookies introduces a new vulnerability called CSRF (Cross-Site Request Forgery), so we would also have to implement Anti-CSRF tokens."

4. "Then why did you use localStorage for this project?"
Your answer: "Because we are using an API Gateway routing requests to multiple microservices on different ports, implementing HttpOnly cookies and managing CORS cookie credentials across a distributed system adds immense complexity. localStorage is the standard, accepted way to demonstrate JWT Bearer Token flows for educational and portfolio projects, as long as we strictly sanitize user inputs to prevent XSS."

Summary for your Viva: Acknowledge the flaw! Tell the examiner you know localStorage is vulnerable to XSS, and explain that the production fix is an HttpOnly cookie. Examiners love it when students are aware of the security tradeoffs they made!

In this project, we are using localStorage, not HttpOnly cookies.

If the examiner asks you how your JWT system handles tokens, here is exactly what your project is doing right now:

Backend Response: When the user enters the correct password and OTP, the Spring Boot Auth Service sends back a JSON object containing the JWT token.
Frontend Storage: The Angular frontend receives that JSON, extracts the token string, and saves it directly into the browser's localStorage (you can actually press F12, go to the Application/Storage tab, and see the finedge_token sitting right there).
Subsequent API Calls: Every time the user clicks a button (like viewing statements or making a transfer), Angular intercepts the request, reads the token out of localStorage, and injects it into the HTTP Headers as Authorization: Bearer <your-token>.
Why did we choose localStorage for your project?
Because your project uses multiple Microservices running on different ports (8081, 8082, 8083) and an API Gateway on 8765, dealing with strict Cross-Origin (CORS) Cookie policies would have been a massive headache. localStorage combined with an Authorization header is the industry-standard way to teach and build decoupled frontend/backend React and Angular apps.

So, if they ask: "Are you vulnerable to XSS?" You answer: "Yes, because the token sits in localStorage, a malicious script could technically read it. But because we don't allow users to post HTML or scripts anywhere on our banking portal (no chatrooms or comment sections), the risk of an XSS injection is extremely low."

Yes, it is absolutely possible! In fact, that is how real banks build their web applications. However, for a student project with a microservices architecture, it is moderately to highly complex to implement.

To give you an idea of the complexity, here is a breakdown of what we would have to change across the entire project to make it work:

1. Backend Changes (Auth Service)
Instead of putting the token in the JSON response ({ "token": "ey..." }), the Auth Controller would need to attach it to the HTTP Response Headers as a Set-Cookie.

You'd have to write code to create a cookie, set HttpOnly = true, Secure = true (which normally requires HTTPS/SSL certificates), and set strict SameSite policies.
2. The Nightmare: CORS & API Gateway
Right now, your API Gateway uses Access-Control-Allow-Origin: * to let the frontend talk to it.

To use cookies, browsers strictly forbid using the * wildcard. We would have to securely configure the API Gateway to only accept requests from exactly http://localhost:4200.
We would also have to enable Access-Control-Allow-Credentials: true in the Gateway, otherwise the browser will refuse to attach the cookie to the HTTP requests.
3. Frontend Changes (Angular)
We would delete all the localStorage code.
We would have to update every single HTTP request in the 

AuthService
 and 

AccountService
 to include { withCredentials: true }. This tells Angular: "Hey, take the hidden cookie the browser is holding, and attach it to this request."
4. The New Threat: CSRF Protection
By fixing XSS, we introduce a new problem: CSRF (Cross-Site Request Forgery).

Because the browser now attaches the cookie automatically, a malicious website (like evil-hacker.com) could trick your browser into sending a "Transfer $500" request to your bank API, and the browser would cheerfully attach the hidden cookie!
To prevent this, we would have to implement a second token called an Anti-CSRF token. The backend would have to generate this, the frontend would have to read it, and then attach it to every POST request as a custom header.
The Verdict for your project
Changing to HttpOnly cookies would take roughly 5 to 8 hours of deep configuration changes, mostly fighting with CORS errors between Angular and the API Gateway.

If the examiner asks you: "Why didn't you implement HttpOnly cookies?" You now have the perfect response:

"I researched it, but because of our distributed microservices routing through an API Gateway, coordinating the Access-Control-Allow-Credentials, dealing with SameSite cookie restrictions over localhost (which lacks HTTPS), and having to build a secondary Anti-CSRF token system was out of scope for the timeline. So we went with localStorage and Bearer tokens, which is the standard JWT teaching model."
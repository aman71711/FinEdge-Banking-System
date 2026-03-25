# FinEdge Banking System — Viva & Presentation Guide

This guide explains how the FinEdge Banking backend works in plain, simple terms, as well as the deeper technical details of the Spring Boot code. It is designed to help you explain the project during a Viva or presentation.

---

## 1. The Big Picture: What is a "Microservices" Architecture?
Instead of building one massive, complicated application (a "monolith"), we broke the backend into **three small, focused mini-applications** called Microservices. 

Think of it like a real bank:
1. **Auth Service** is the **Security Guard at the front door**. It checks your ID and gives you a visitor badge.
2. **User Service** is the **Customer Service Desk**. It helps you open an account or update your address.
3. **Account Service** is the **Bank Teller Vault**. It handles your actual money (deposits, withdrawals).

Because they are separate, if the User Service crashes, people can still withdraw money through the Account Service. 

*We also have two "Helper" services:*
- **Eureka Server:** The phonebook. It keeps track of where the other 3 services live so they can talk to each other.
- **API Gateway:** The main receptionist. The frontend only talks to the Gateway, and the Gateway routes the request to the correct service.

---

## 2. How the 3 Main Services Work (The Flow)

### 🚪 Auth Service (Authentication & Security)
**What it does:** Verifies who you are and handles security (Login, Passwords, OTPs, Account Locking).

**How it works (The Flow):**
1. You enter your username and password on the login screen.
2. The Auth Service checks its database to see if the password matches.
3. If it matches, it generates a **6-digit OTP (One Time Password)** and prints it to the console.
4. Once you enter the OTP, the Auth Service gives you a **JWT (JSON Web Token)**. This token is like a digital ID badge. You show this badge for all future requests to prove you are logged in.
5. **Security features:** If you type the wrong password 3 times, the Auth Service temporarily locks your account for 15 minutes.

### 📝 User Service (Onboarding & Profiles)
**What it does:** Manages the creation and updating of Customer and Employee profiles.

**How it works (The Flow):**
1. When a Manager creates a new Customer (e.g., John Doe), the User Service saves John's address, contact info, and generates a CIF number (Customer ID) and an Account Number.
2. **The Sync Problem:** The Auth Service needs to know John exists so he can log in, and the Account Service needs to know John exists so he can deposit money!
3. **The Solution:** As soon as the User Service creates John, it makes a "behind-the-scenes" call to the Auth Service (to create his login credentials) and the Account Service (to open his bank account with $0 balance at the same time).

### 💰 Account Service (Money & Transactions)
**What it does:** Handles the actual money. It processes deposits, withdrawals, transfers, and keeps a history of all transactions.

**How it works (The Flow):**
1. You request to Transfer $50 to your friend. 
2. The Account Service first talks to the **Auth Service** to send you a verification OTP.
3. Once you enter the OTP, the Account Service checks if you have at least $50 in your balance.
4. If you have enough money, it deducts $50 from your account, adds $50 to your friend's account, and writes two lines in the "Transaction History" table (one for you, one for your friend).
5. All money logic relies on math and strict checks to ensure balances never drop below zero.

---

## 3. Technical Implementation (Under the Hood)

If the examiner asks about the code itself, here is exactly how Spring Boot operates within each microservice.

### The 4 Main Layers of Every Spring Boot Service
Every microservice is divided into 4 specific layers. If a request comes in from the Angular frontend, it trickles down through these layers:

1. **Controller Layer (`@RestController`)**: The Entry Point. It receives the HTTP Request (like a GET or POST), extracts the data, and passes it to the Service layer.
2. **Service Layer (`@Service`)**: The Brain. This is where all the business logic happens (e.g., verifying if a user has enough balance, calculating interest, generating OTPs). 
3. **Repository/DAO Layer (`@Repository`)**: The Database Communicator. It talks directly to the SQL database to fetch or save information.
4. **Model/Entity Layer (`@Entity`)**: The Data Structure. These are basic Java objects (POJOs) that represent a table in the database (e.g., `Customer`, `Transaction`).

### How Data is Saved to SQL (Hibernate & JPA)
We do not write raw SQL queries like `INSERT INTO accounts VALUES(...)`. Instead, we use **Spring Data JPA**.

1. **The `@Entity` Annotation:** We label our `Customer.java` class with `@Entity`. Spring automatically looks at this class and creates a `customers` table in the SQL database. Every variable (like `String name`) becomes a column in that table.
2. **The `JpaRepository` Interface:** We create an interface like `CustomerRepository extends JpaRepository<Customer, String>`. 
3. **Saving Data:** When we want to save a new customer in the Service layer, we simply write: `customerRepository.save(newCustomer);`. Spring Boot internally converts that Java method into a `SQL INSERT` or `UPDATE` statement and executes it against the database automatically.

### Key Annotations to Know for Viva
If asked "What annotations did you use in this project?", you should list these core ones:

- **`@SpringBootApplication`**: The starting point of the microservice. It tells Spring to boot up the application, auto-configure settings, and scan for other components.
- **`@RestController`**: Used on Controller classes. It tells Spring "This class handles web requests and returns data (JSON format) directly to the frontend."
- **`@RequestMapping("/api/...")`**: Defines the base URL path for the controller (e.g., `/api/auth`).
- **`@PostMapping`, `@GetMapping`, `@PutMapping`**: Used on methods within the Controller to define what type of HTTP request they respond to.
- **`@Service`**: Used on Service classes to tell Spring this class holds business logic.
- **`@Entity` & `@Table`**: Used in the Model layer to map a Java class to a SQL database table.
- **`@Id` & `@GeneratedValue`**: Used inside Entities to mark the Primary Key of the table.
- **`@Autowired` (or Constructor Injection)**: Used for Dependency Injection. It tells Spring to automatically create and provide an instance of a required class (like giving the Controller access to the Service).
- **`@EnableEurekaClient`**: Tells this microservice to register itself with the Eureka Discovery Server on startup.
- **`@EnableScheduling`**: Used in our `AuthService` to allow the `@Scheduled` annotation to run time-based background tasks (like cleaning up expired OTPs from memory every 2 minutes).

---

## 4. Common Viva Questions & Answers

**Q: Why didn't you put all 3 services into one application?**
> "We used Microservices so our app can scale better. If millions of people are making transactions but no one is creating new accounts, we can run 5 copies of the Account Service and only 1 copy of the User Service. It also isolates failures — if the User Service crashes, transactions keep working."

**Q: How do the services talk to each other?**
> "They use synchronous REST APIs (HTTP calls). For example, when creating a customer, the User Service uses a `RestTemplate` or `FeignClient` to make a behind-the-scenes HTTP POST request to the Auth Service to pass along the new login details."

**Q: How is the application secured?**
> "We use **JWT (JSON Web Tokens)**. When you log in, you get a token. We also added **2-Factor Authentication (OTP)** for both logging in and making money transfers. For brute-force protection, we implemented **in-memory Account Locking** and **CAPTCHA verification**."

**Q: Where is the data stored?**
> "We use a SQL database. Each microservice has its own separate, isolated database configuration (application.properties). We use Spring Data JPA to map our Java POJOs directly to tables using `@Entity`, allowing us to manipulate database records using Java objects rather than raw SQL strings."

**Q: What happens if I bypass the frontend and try to hit the backend directly (e.g., via Postman)?**
> "Unless you have a valid JWT token generated by the Auth Service passed in the active HTTP Authorization Header as a Bearer token, the API Gateway and the individual services will instantly reject your request with a 401 Unauthorized error."

---

## 5. Potential Code-Specific Examiner Questions

If the examiner asks you to open the code and explain specific logic, be prepared for these questions:

**1. "Show me where you validate user credentials."**
> **Where to point:** Open `AuthService.java` in the Auth Service.
> **What to explain:** "Here in `customerLogin()`, we take the username and use `passwordEncoder.matches(rawPassword, encodedPasswordFromDB)`. We also check if the account is temporarily locked due to failed attempts using our `LoginAttemptInfo` tracker."

**2. "How did you implement the OTP logic without a text-message provider?"**
> **Where to point:** Open `OtpService.java` in the Auth Service.
> **What to explain:** "Because this is a project environment, we built a custom `OtpService`. It generates a random 6-digit number, stores it in an in-memory `ConcurrentHashMap` with a 5-minute expiry, and prints it to the console. A background task running on a `@Scheduled` timer runs every 2 minutes to delete expired OTPs so we don't leak memory."

**3. "Show me how data is saved to the database. Where is your SQL?"**
> **Where to point:** Open any `@Repository` file (e.g., `CustomerDao.java` or `CustomerRepository.java`).
> **What to explain:** "We don't write raw SQL. We extend `JpaRepository<Customer, String>`. Spring Data JPA looks at our `@Entity` model and automatically generates the `save()`, `findById()`, and `delete()` SQL queries behind the scenes."

**4. "How does the API Gateway know where the other services are?"**
> **Where to point:** Open `application.yml` or `application.properties` in the API Gateway.
> **What to explain:** "The Gateway uses Spring Cloud Gateway routing rules. For example, any request starting with `/api/auth/**` is automatically routed to `lb://auth-service`. The `lb://` means 'Load Balancer', which asks the Eureka Server for the exact IP address and port of the auth service."

**5. "How did you handle Cross-Origin Resource Sharing (CORS) errors?"**
> **Where to point:** Open `GatewayConfig.java` in the API Gateway (or mention the Global CORS configuration).
> **What to explain:** "Because our Angular frontend runs on port `4200` and the backend is on `8765`, the browser blocks requests by default for security. We configured a `CorsWebFilter` in the API Gateway to explicitly allow requests from `http://localhost:4200` with the needed headers like Authorization."

**6. "What happens if two people try to withdraw money from the same account at the exact same millisecond?"**
> **Where to point:** Open `AccountService.java` in the Account Service.
> **What to explain:** "In a production environment, we use `@Transactional` on the class or method. This tells the database to lock the row during the transaction. If Person A and Person B try it at the same time, the database forces Person B's request to wait until Person A's withdrawal finishes and the new balance is saved."

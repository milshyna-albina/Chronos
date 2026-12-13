# Chronos Project Documentation

## Challenge Based Learning (CBL) Progress

### Engage
* The main goal of the project is to develop a full-stack collaborative time-management web application
* The platform allows users to organize personal schedules, manage multiple calendars and categorize activities into arrangements, reminders and tasks
* The project includes user accounts, customizable calendars, events with time and category metadata, role-based collaboration, email/link invitations and real-time notifications

### Investigate
* Studied REST API design principles, client-server communication
* Explored NoSQL document modeling with **MongoDB** and **Mongoose** to store users, calendars, events, participant roles
* Analyzed technical differences between event categories (arrangement, reminder, task) and layout logic for week, month and year views
* Researched third-party API integration for country-based national holiday calendars and email/in-app notification flows
* Investigated **Docker** and **Docker Compose** to containerize the frontend, backend and database services
* Planned the full-stack architecture to support role-based access (owner, editor, viewer) and sharing workflows without rewriting core business logic

As a result of this stage, the technology stack (Node.js, Express, MongoDB, Mongoose, React, React Router, Axios, Docker) was selected and the application architecture was established.

### Act
* Developed the backend REST API using **Node.js, Express, MongoDB and Mongoose** alongside a single-page frontend client built with **React, React Router and Axios**
* Containerized the frontend, backend and database environments using **Docker** and **Docker Compose**
* Implemented a role-based access control model governing calendar and event permissions
* Built complete authentication and account recovery flows, including registration, 6-digit email verification, login, password reset via tokenized links and account deletion
* Implemented multi-calendar management with visibility toggles, custom colors, country-based national holiday integration and member role administration
* Built three interactive calendar views featuring a live current-time indicator and collision clustering for overlapping timed events
* Integrated sharing workflows supporting direct invitations and shareable access links for both calendars and individual events
* Developed user profile viewing and editing pages with avatar uploads, password updates and custom confirmation modals
* Designed a unified responsive interface with adaptive layouts for desktop, tablet and mobile screens

The implementation stage resulted in a complete, responsive collaborative calendar application.

## Program Algorithm Overview

The application follows a decoupled client-server architecture where the React frontend manages routing, UI state and visual layout calculations, while the Node.js/Express backend enforces authentication, role permissions and MongoDB persistence. The standard request flow is:

`Client UI → HTTP Client (Axios) → API Routes → Auth & Validation Middlewares → Controllers → Mongoose Models → MongoDB → JSON Response`

### Routing & Navigation Layer
* Maps public and protected application views on the client (`/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/confirm-email`, `/calendar`, `/profile`, `/profile/edit`, `/events/new` and `calendar/share` routes)
* On initial load the authentication context verifies the active session cookie against the server before resolving user state
* HTTP response interceptors automatically redirect users to the main page when a session expires, while allowing manual logouts to return cleanly

### Calendar & Event Management
* Fetches user-owned calendars, shared calendars and national holidays, filtering visible events dynamically based on active calendar checkboxes and assigning each event its parent calendar's display color
* Supports distinct event types with category-specific metadata, default durations for arrangements and dual creation flows (quick inline creation by clicking on the calendar grid or full creation via a dedicated page)
* Organizes dates into annual, monthly and weekly grids—displaying categorized event badges and overflow modals in month/year views, while in week view separating full-day/multi-day events into non-overlapping horizontal grid tracks and grouping overlapping timed events into cascading collision clusters that elevate to the foreground on hover

### Invitation Flow
* Calendars and events can be shared either by direct invitation or via generated share links
* Incoming invitations and share links validate user authentication and permissions before attaching the user as a participant with the designated role

## Role-Based Access Control

Access to shared resources is enforced across both the API and the user interface through three distinct roles:

| Role | Calendar permissions                                                                                                                                        | Event permissions                                                                                                  |
| :--- |:------------------------------------------------------------------------------------------------------------------------------------------------------------|:-------------------------------------------------------------------------------------------------------------------|
| **Owner** | Full control: edit calendar settings, invite or remove members, change member roles (editor/viewer), delete the calendar (except the default main calendar) | Full control: create, edit, share, delete any event within the calendar                                            |
| **Editor** | Can edit calendar details, but cannot share the calendar, manage members or delete it                                                                       | Can create new events, edit existing events and share events; cannot delete calendar events created by other users |
| **Viewer** | Read-only access: can view calendar details and participants                                                                                                | Read-only access: can view event details                                                                           |

## Authentication and User Management

### Registration & Email Verification
1. The user submits registration credentials (`login`, `email`, `password`, `passwordConfirmation`). Client and server layers validate format and length constraints.
2. The password is hashed on the server before storing the user document in MongoDB and a default main calendar is automatically created for the new user.
3. A 6-digit verification code is dispatched to the user's email and verified on the email confirmation screen before granting full access.

### Login & Session Persistence
1. The user submits a login/email identifier and password.
2. Upon verification the server issues an HTTP-only authentication cookie.

### Password Recovery & Profile Management
1. Users can request a password reset link via email (protected by a rate-limit cooldown timer) and set a new password using the emailed token.
2. Authenticated users can view their own or other members profiles, update personal details, upload a custom avatar image, change their password or permanently delete their account.

## Error Handling & Security

The application handles validation and authorization errors gracefully on both the server and client sides, returning clear HTTP status codes (`400`, `401`, `403`, `404`, `409`, `429`) and user-friendly inline messages.

**Key Security:**
* Authentication tokens are stored in HTTP-only cookies, preventing client-side JavaScript from directly accessing them and reducing the risk of token theft through XSS attacks.
* Request inputs are sanitized and validated through strict Mongoose schemas and field validators before querying MongoDB.
* Every state-changing calendar or event request verifies the authenticated user's role on the backend before execution.
* Client-side validators check email formats, required fields and password strength rules in real time.

# Schengen Visa Mobile — Backend Integration Plan

**Date:** July 7, 2026  
**Projects reviewed:**

- Mobile: `schengen-visa-mobile` (Expo / React Native)
- Backend: `schengen-visa-web` (FastAPI + PostgreSQL + Next.js web frontend)

**Status:** Analysis only — no implementation started.

---

## Executive Summary

The mobile app has a **broad UI surface (~47 routable screens)** across auth, onboarding, home, explore, slots, application, docs, and profile. **Only a thin slice is connected to the live backend today:**

| Area                                              | Integration level                     |
| ------------------------------------------------- | ------------------------------------- |
| Auth (login, signup, OTP, password reset, Google) | **Integrated**                        |
| Countries list                                    | **Integrated**                        |
| Visa details, rules check, appointment centers    | **Integrated**                        |
| Everything else                                   | **Mock / local (MMKV) / placeholder** |

The backend (`schengen-visa-web`) is **mature and feature-rich**. Most mobile gaps are on the **client side** — wiring existing APIs, mapping mobile UI state to backend payloads (especially `travel-requests`), and adopting native payment flows (Stripe / PayPal / Authorize.Net).

**3-week verdict (realistic):**  
A **core MVP path** (auth hardening → create booking → pay → view booking/docs → basic profile) is **achievable in 3 weeks** with 1–2 experienced developers who know both codebases. **Full integration of every screen and module is not realistic in 3 weeks** — expect **6–10 weeks** for complete parity with the web booking + post-payment experience.

---

## 1. Mobile App Architecture (Current State)

### 1.1 Routing map

| Layer       | Path prefix                                                | Screens          |
| ----------- | ---------------------------------------------------------- | ---------------- |
| Root        | `/`, `/appointment-checklist`, `/docs/application-details` | 3                |
| Tabs        | `/(tabs)/dashboard`, `home`, `slots`, `docs`, `profile`    | 5                |
| Onboarding  | `/onboarding/*`                                            | 17               |
| Application | `/application/about-you` (+ 6 embedded steps)              | 7 steps, 1 route |
| Slots       | `/slots/*`                                                 | 9                |
| Profile     | `/profile/*`                                               | 6                |

**Total: ~47 distinct user-facing screens** (auth modals are not routes).

### 1.2 API client stack (mobile)

| File                              | Role                                                |
| --------------------------------- | --------------------------------------------------- |
| `src/api/client/createClient.ts`  | Axios instance, 401 retry hook                      |
| `src/api/client/index.ts`         | Exports `apiClient` (**no `refreshSession` wired**) |
| `src/api/interceptors/request.ts` | Attaches `Authorization: Bearer` from SecureStore   |
| `src/config/env.ts`               | `EXPO_PUBLIC_API_BASE_URL`                          |
| `src/config/authApiPaths.ts`      | Auth path env overrides                             |

**Base URL:** `EXPO_PUBLIC_API_BASE_URL` (default prod: `https://app.schengenvisaitinerary.com`)  
**API prefix:** `/api/...` (no `/v1`)

### 1.3 Data persistence (mobile)

| Storage               | Used for                                                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| `expo-secure-store`   | Access + refresh tokens                                                                         |
| MMKV (`src/lib/mmkv`) | Onboarding flow, visa application draft, home application state, slot booking, application step |
| In-memory Zustand     | Travellers seed, notification toggle, slot alert flow, auth modals                              |

**No server sync** exists outside auth tokens and the few React Query hooks.

---

## 2. Backend Architecture (Reusable Surface)

### 2.1 Stack

- **FastAPI** + **SQLAlchemy async** + **PostgreSQL** (schema `visa`)
- **JWT** access (1h) + refresh (7d)
- **S3** presigned uploads
- **Stripe**, **PayPal**, **Authorize.Net**
- **Firebase FCM** for push
- **Tesseract OCR** for passport MRZ

### 2.2 Core domain model (web ↔ mobile)

The web app models visa bookings as **`travel_requests`**, not a separate “visa application” resource:

```
POST /api/travel-requests          → create booking
GET  /api/travel-requests/my-requests → user's bookings
GET  /api/travel-requests/{id}     → booking detail + docs
POST /api/travel-requests/{id}/sync-review → update from review step
POST /api/payments                 → pay for booking
GET  /api/payments/my-payments     → payment history
GET  /api/documents/user/{user_id} → wallet-style stored docs
POST /api/ocr/passport             → passport scan
```

The mobile **7-step application wizard** (About You, Passport, Work & Funds, etc.) has **no dedicated backend resource**. Data must map into:

- `travelers_details[]` on create/update
- `general_information` JSON on the travel request
- `/api/documents/*` for file attachments
- Possibly `POST /api/travel-requests/{id}/sync-review` for post-payment edits

### 2.3 Backend gaps for mobile-specific UX

| Mobile feature                              | Backend status                                                                       |
| ------------------------------------------- | ------------------------------------------------------------------------------------ |
| Home dashboard aggregate                    | **Missing** — no `GET /home/dashboard`; compose from multiple APIs                   |
| Saved travellers (profile)                  | **Missing** — travellers are per `travel_request_id` only                            |
| Wallet as a product                         | **Missing** — use `GET /api/documents/user/{user_id}`                                |
| Slot booking list (my bookings)             | **Partial** — bookings are `travel_requests` with `only_visa_appointment` package    |
| `/api/appointment-slots` router             | **Dead code** — not mounted in `main.py`; use `/api/visa-appointments/*`             |
| Application form steps API                  | **Missing** — no step-by-step save; use travel request + documents                   |
| reCAPTCHA on signup                         | **Exists on backend** — mobile must send token or backend must exempt mobile clients |
| In-app UPI / Apple Pay / Google Pay buttons | **Not in backend** — UI mock only; real flow is Stripe/PayPal/Auth.Net               |

---

## 3. Authentication & Session Analysis

### 3.1 What works today (mobile)

| Flow              | Mobile endpoint           | Backend endpoint                           | Status |
| ----------------- | ------------------------- | ------------------------------------------ | ------ |
| Sign up           | `authApi.signUp`          | `POST /api/auth/signup`                    | ✅     |
| Verify signup OTP | `authApi.verifySignUpOtp` | `POST /api/auth/signup-verify-otp`         | ✅     |
| Resend signup OTP | `authApi.resendSignUpOtp` | `POST /api/auth/signup-resend-otp`         | ✅     |
| Sign in           | `authApi.signIn`          | `POST /api/auth/login`                     | ✅     |
| Forgot password   | `authApi.forgotPassword`  | `POST /api/auth/forgot-password`           | ✅     |
| Verify reset OTP  | `authApi.verifyResetOtp`  | `POST /api/auth/verify-password-reset-otp` | ✅     |
| Reset password    | `authApi.resetPassword`   | `POST /api/auth/reset-password`            | ✅     |
| Google login      | `authApi.googleLogin`     | `POST /api/auth/google-login`              | ✅     |

Tokens stored in SecureStore (`auth.accessToken`, `auth.refreshToken`).

### 3.2 Gaps & risks

| Issue                           | Impact                                                                 | Required work                                                         |
| ------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **Token refresh not wired**     | `createApiClient()` called without `refreshSession`; 401s log user out | Implement `POST /api/auth/refresh`, wire into `apiClient`             |
| **No auth gate on most routes** | Guest can reach dashboard, pay mock flows                              | Add session guard + optional guest flow via `guest-login-*`           |
| **reCAPTCHA on signup**         | Backend may reject mobile signup without captcha token                 | Backend mobile exemption or invisible captcha / server-side proxy     |
| **Email verification**          | Backend supports `verify-email`; mobile ignores it                     | Decide policy: require verification or skip for mobile                |
| **Logout**                      | Mobile clears local tokens only                                        | Optional: `POST /api/auth/logout` with refresh revoke                 |
| **Profile fetch after login**   | Mobile never calls `GET /api/user/profile`                             | Wire profile hero from API                                            |
| **Change password (profile)**   | Placeholder toast                                                      | Use reset-password flow or add authenticated change-password endpoint |
| **Delete account**              | Placeholder alert                                                      | `DELETE /api/user/delete/{user_id}` exists                            |

### 3.3 Recommended auth integration sequence

1. Wire `POST /api/auth/refresh` + global 401 handler
2. Fetch `GET /api/user/profile` on app boot when token exists
3. Gate payment/booking routes behind auth (or guest OTP flow)
4. Register FCM token after login (`POST /api/notifications/device-tokens`)

---

## 4. File Upload Integration

### 4.1 Mobile today

| Location                                        | Current behavior               |
| ----------------------------------------------- | ------------------------------ |
| `src/services/upload/uploadWithPresignedUrl.ts` | Utility ready, **unused**      |
| Onboarding passport upload                      | Mock progress + random failure |
| `passportProcessing.ts`                         | Mock OCR (`sleep` + random)    |
| Application documents step                      | Gallery picker only, no upload |
| Profile traveller sheet                         | Placeholder toasts             |
| Profile wallet                                  | Placeholder toast              |

### 4.2 Backend upload flow (3-step, recommended)

```
1. POST /api/documents/presign        → { upload_url, document_id, ... }
2. PUT  <presigned S3 URL>            → raw file (mobile fetch)
3. POST /api/documents/confirm        → finalize DB record
```

**Alternatives:**

- `POST /api/documents/upload` — multipart direct upload
- `POST /api/documents/upload-document` — single-step private upload
- `POST /api/ocr/passport` — passport image → MRZ fields (replaces mock OCR)

### 4.3 Integration per screen

| Screen                       | Upload type            | Backend APIs                                                |
| ---------------------------- | ---------------------- | ----------------------------------------------------------- |
| Upload Passport (onboarding) | Passport scan          | `presign` → S3 → `confirm` + `POST /api/ocr/passport`       |
| Passport Details Review      | Read OCR result        | `GET /api/ocr/passport/{scan_id}`                           |
| Application → Documents      | Visa docs              | `presign` / `upload-document` linked to `travel_request_id` |
| Profile → Wallet             | User documents         | `GET /api/documents/user/{user_id}`, upload via presign     |
| Profile → Travellers         | Passport per traveller | Upload + attach to traveller row on travel request          |
| Docs → Application Details   | Download               | `GET /api/documents/{id}/download-url`                      |

### 4.4 Blockers

- Mobile must obtain `travel_request_id` **before** attaching booking documents
- OCR response shape must be mapped to mobile `passportOcrStore` / review screen
- Image size limits and MIME types must match backend validation

---

## 5. Payment Integration

### 5.1 Mobile today (all mock)

| Flow                | Screens                                              | Current behavior                     |
| ------------------- | ---------------------------------------------------- | ------------------------------------ |
| Onboarding checkout | Order Summary → Secure Payment → Application Created | Sets `paymentCompleted` in MMKV      |
| Slot booking        | Review Slot Booking Pay → Success                    | `slotBookingStore.completePayment()` |
| Slot alert          | Review Slot Alert Pay → Success                      | `slotAlertFlowStore` in-memory       |
| Profile invoices    | Payment & Invoice                                    | Static `paymentData.ts`              |

**No Stripe, Razorpay, PayPal, or UPI SDK integrated.**

### 5.2 Backend payment options

| Method                        | Endpoints                                    | Mobile suitability                                                                          |
| ----------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------- |
| **Stripe Checkout**           | `create-session`, `verify-session`, webhooks | **Best for MVP** — use `@stripe/stripe-react-native` or WebView checkout + deep link return |
| **PayPal Standard**           | `generate-url`, IPN, return URLs             | WebView / browser redirect                                                                  |
| **Authorize.Net hosted**      | `hosted-session`, `verify-hosted`            | WebView                                                                                     |
| **Direct POST /api/payments** | Creates payment record                       | Needs payment method token from gateway                                                     |

### 5.3 Recommended payment flow (mirror web)

```
1. POST /api/travel-requests/price-preview     → validate pricing
2. POST /api/travel-requests                   → create booking (get request_id)
3. POST /api/payments/stripe-checkout/create-session { travel_request_id }
4. Open Stripe (native SDK or WebView)
5. POST /api/payments/stripe-checkout/verify-session
6. GET  /api/travel-requests/{id}              → refresh status
7. GET  /api/payments/my-payments              → profile history
8. GET  /api/payments/{id}/invoice             → PDF download
```

**Slot alert flow:** Web uses `POST /api/visa-appointments/notify` + separate payment — map mobile alert purchase to a `travel_request` with `only_visa_appointment` or dedicated subscription product (confirm with backend team).

### 5.4 Coupon support

- `POST /api/travel-requests/{id}/apply-coupon`
- `DELETE /api/travel-requests/{id}/coupon`
- Mobile order summary should call price-preview with coupon code

---

## 6. Module-by-Module Analysis

### 6.1 Auth & onboarding

| Feature                       | Mobile                | Backend                                                       | Status                                            |
| ----------------------------- | --------------------- | ------------------------------------------------------------- | ------------------------------------------------- |
| Get Started / auth modals     | UI                    | `/api/auth/*`                                                 | **Partial** — APIs work, refresh & gating missing |
| Smart Gate                    | Local state           | —                                                             | **Not integrated**                                |
| Destination selection         | Local + countries API | `/api/services/airports/countries`                            | **Partial**                                       |
| Visa guide                    | `useVisaDetails`      | `/api/services/visa/*`, `/api/visa-appointments/{cc}/centers` | **Integrated**                                    |
| Setup profile                 | Local form            | `PUT /api/user/update/{id}`                                   | **Not integrated**                                |
| Purpose of travel             | Local                 | Part of `visa_details` in travel request                      | **Not integrated**                                |
| Appointment slot (onboarding) | Static cities         | `/api/visa-appointments/{cc}/calendar`                        | **Not integrated**                                |
| Upload passport               | Mock                  | `/api/ocr/passport`, `/api/documents/*`                       | **Not integrated**                                |
| Who's traveling               | MMKV                  | `travelers_details` on travel request                         | **Not integrated**                                |
| Travel services               | Static prices         | `POST /api/services/pricing/calculate`                        | **Not integrated**                                |
| Order summary                 | Local                 | `POST /api/travel-requests/price-preview`                     | **Not integrated**                                |
| Secure payment                | Mock                  | Stripe / payments APIs                                        | **Not integrated**                                |
| Application created           | Local celebration     | —                                                             | **Not integrated**                                |

**Reference implementation:** `schengen-visa-web/frontend/app/visa-booking/` + `frontend/lib/travelRequestApi.ts` + `visa-travel-request-payload.ts`

### 6.2 Home (dashboard tab)

| Feature                 | Mobile      | Backend                                      | Status             |
| ----------------------- | ----------- | -------------------------------------------- | ------------------ |
| Greeting / header       | Static      | `GET /api/user/profile`                      | **Not integrated** |
| Active application card | MMKV mock   | `GET /api/travel-requests/my-requests`       | **Not integrated** |
| Document readiness      | Static      | Documents + request status                   | **Not integrated** |
| Important alerts        | Static      | `GET /api/notifications/my-notifications`    | **Not integrated** |
| Promo banner            | Static      | CMS / blogs optional                         | **Not integrated** |
| Your services           | Static      | Derived from active requests                 | **Not integrated** |
| Schengen countries      | Static list | `/api/visa-appointments/availability/browse` | **Not integrated** |
| Appointment checklist   | Static      | Documents + request detail                   | **Not integrated** |

`fetchHomeDashboard()` in `homeDashboardApi.ts` is explicitly a stub.

### 6.3 Explore (home tab label "Explore")

| Feature                  | Mobile                | Backend                           | Status                                              |
| ------------------------ | --------------------- | --------------------------------- | --------------------------------------------------- |
| Recommended destinations | `exploreHomeData.ts`  | Tour packages / visa availability | **Not integrated**                                  |
| Entry requirements       | Static icons          | `/api/services/visa/rules/check`  | **Partial** (used in visa guide, not explore cards) |
| Visa application sheet   | Countries + visa APIs | Same as onboarding                | **Partial**                                         |

`GET /api/tour-packages` exists in mobile `src/api/services/tourPackages.ts` but is **never called**.

### 6.4 Slots

| Feature                   | Mobile                    | Backend                                           | Status                                |
| ------------------------- | ------------------------- | ------------------------------------------------- | ------------------------------------- |
| Appointment slots list    | `appointmentSlotsData.ts` | `GET /api/visa-appointments/availability`         | **Not integrated**                    |
| My bookings               | Mock                      | `GET /api/travel-requests/my-requests` (filtered) | **Not integrated**                    |
| Slot alerts               | Mock                      | `POST /api/visa-appointments/notify`              | **Not integrated**                    |
| Choose service / booking  | Local stores              | `POST /api/travel-requests` + calendar APIs       | **Not integrated**                    |
| Slot payments             | Mock                      | Stripe checkout                                   | **Not integrated**                    |
| Centers (visa guide only) | Integrated                | `GET /api/visa-appointments/{cc}/centers`         | **Integrated** (onboarding path only) |

### 6.5 Application (7-step wizard)

| Step            | Mobile            | Backend                                     | Status             |
| --------------- | ----------------- | ------------------------------------------- | ------------------ |
| About You       | Local form fields | `travelers_details` + `general_information` | **Not integrated** |
| Passport        | Local             | Documents + OCR                             | **Not integrated** |
| Work & Funds    | Local             | `general_information`                       | **Not integrated** |
| Trip Details    | Local             | `visa_details`, `general_information`       | **Not integrated** |
| Stay & Contacts | Local             | `general_information`                       | **Not integrated** |
| Documents       | Picker only       | `/api/documents/*`                          | **Not integrated** |
| Review          | Mock data         | `sync-review` + request detail              | **Not integrated** |

**Critical:** Form data is not even persisted to MMKV — only `applicationStep` is saved.

### 6.6 Docs

| Feature             | Mobile        | Backend                                    | Status             |
| ------------------- | ------------- | ------------------------------------------ | ------------------ |
| Docs home           | `docsData.ts` | `GET /api/travel-requests/my-requests`     | **Not integrated** |
| Application details | Static        | `GET /api/travel-requests/{id}`, documents | **Not integrated** |

### 6.7 Profile

| Feature              | Mobile                | Backend                                                      | Status             |
| -------------------- | --------------------- | ------------------------------------------------------------ | ------------------ |
| User hero            | Static `PROFILE_USER` | `GET /api/user/profile`                                      | **Not integrated** |
| Applications section | Static                | `GET /api/travel-requests/my-requests`                       | **Not integrated** |
| Payment & Invoice    | Static                | `GET /api/payments/my-payments`, invoice PDF                 | **Not integrated** |
| Wallet               | Static                | `GET /api/documents/user/{user_id}`                          | **Not integrated** |
| Saved travellers     | In-memory seed        | **No global API** — needs new endpoint or reuse last request | **Not integrated** |
| Notifications toggle | Local only            | Device tokens + preferences                                  | **Not integrated** |
| Security & Privacy   | Placeholders          | Password reset exists; delete account API exists             | **Partial**        |
| Help & Support       | Static FAQ            | Contact API optional (`POST /api/contacts`)                  | **Not integrated** |
| About                | Static                | —                                                            | **N/A**            |
| Logout               | Clears tokens         | `POST /api/auth/logout` optional                             | **Partial**        |

---

## 7. APIs Already Integrated (Mobile)

| #   | Method | Endpoint                               | Used in              |
| --- | ------ | -------------------------------------- | -------------------- |
| 1   | POST   | `/api/auth/login`                      | Sign in modal        |
| 2   | POST   | `/api/auth/signup`                     | Create account modal |
| 3   | POST   | `/api/auth/signup-verify-otp`          | OTP modal            |
| 4   | POST   | `/api/auth/signup-resend-otp`          | OTP modal            |
| 5   | POST   | `/api/auth/forgot-password`            | Reset password flow  |
| 6   | POST   | `/api/auth/verify-password-reset-otp`  | Reset password flow  |
| 7   | POST   | `/api/auth/reset-password`             | Reset password flow  |
| 8   | POST   | `/api/auth/google-login`               | Google sign-in       |
| 9   | GET    | `/api/services/airports/countries`     | Country selectors    |
| 10  | GET    | `/api/services/visa/country/{country}` | Visa guide           |
| 11  | GET    | `/api/services/visa/rules/check`       | Visa guide           |
| 12  | GET    | `/api/visa-appointments/{cc}/centers`  | Visa guide           |

**Defined but unused:** `GET /api/tour-packages`

**Not wired despite infrastructure:** `POST /api/auth/refresh`, all travel/payment/document/notification endpoints.

---

## 8. Screen-by-Screen Integration Checklist

Priority: **P0** = blocks core journey · **P1** = important post-MVP · **P2** = polish / nice-to-have

Estimates assume 1 developer familiar with both repos.

| #   | Screen                         | Route                                  | Status         | Required API(s)                                                   | Backend                  | Priority | Est. |
| --- | ------------------------------ | -------------------------------------- | -------------- | ----------------------------------------------------------------- | ------------------------ | -------- | ---- |
| 1   | Get Started                    | `/`                                    | Partial        | Auth endpoints                                                    | Exists                   | P0       | 0.5d |
| 2   | Sign In / Sign Up / OTP modals | modal                                  | Partial        | Auth + refresh + profile                                          | Exists / refresh unwired | P0       | 1d   |
| 3   | Smart Gate                     | `/onboarding/smart-gate`               | Not integrated | Profile, optional guest auth                                      | Exists                   | P1       | 0.5d |
| 4   | Destination Selection          | `/onboarding/destination`              | Partial        | Countries (done), destinations browse                             | Partial                  | P1       | 1d   |
| 5   | Visa Guide                     | `/onboarding/visa-guide`               | Integrated     | Visa details, rules, centers                                      | Exists                   | —        | —    |
| 6   | Setup Profile                  | `/onboarding/setup-profile`            | Not integrated | `GET/PUT /api/user/profile`, `update/{id}`                        | Exists                   | P0       | 1d   |
| 7   | Purpose of Travel              | `/onboarding/purpose-of-travel`        | Not integrated | Part of travel request payload                                    | Exists                   | P0       | 0.5d |
| 8   | Appointment Slot               | `/onboarding/appointment-slot`         | Not integrated | `calendar`, `centers`, `states`                                   | Exists                   | P0       | 2d   |
| 9   | Upload Passport                | `/onboarding/upload-passport`          | Not integrated | presign, confirm, OCR                                             | Exists                   | P0       | 2d   |
| 10  | Passport Processing            | `/onboarding/passport-processing`      | Not integrated | `POST /api/ocr/passport`                                          | Exists                   | P0       | 1d   |
| 11  | Passport Details Review        | `/onboarding/passport-details-review`  | Not integrated | `GET /api/ocr/passport/{id}`                                      | Exists                   | P0       | 1d   |
| 12  | Prepare Visa Appointment       | `/onboarding/prepare-visa-appointment` | Not integrated | Calendar + centers                                                | Exists                   | P1       | 1d   |
| 13  | Who's Traveling                | `/onboarding/whos-traveling`           | Not integrated | `travelers_details`                                               | Exists                   | P0       | 1d   |
| 14  | Travel Services                | `/onboarding/travel-services`          | Not integrated | `POST /api/services/pricing/calculate`                            | Exists                   | P0       | 1.5d |
| 15  | Order Summary                  | `/onboarding/order-summary`            | Not integrated | `price-preview`, coupons                                          | Exists                   | P0       | 1.5d |
| 16  | Secure Payment                 | `/onboarding/secure-payment`           | Not integrated | Stripe checkout + verify                                          | Exists                   | P0       | 3d   |
| 17  | Application Created            | `/onboarding/application-created`      | Not integrated | `GET /api/travel-requests/{id}`                                   | Exists                   | P0       | 0.5d |
| 18  | Destination Processing         | `/onboarding/destination-processing`   | Not integrated | Async job status (if any)                                         | Unknown                  | P2       | 1d   |
| 19  | Edit Visa Details              | `/onboarding/edit-visa-details`        | Not integrated | `sync-review`, `PUT travel-requests/{id}`                         | Exists                   | P1       | 1.5d |
| 20  | Home Dashboard                 | `/(tabs)/dashboard`                    | Not integrated | **New aggregate** or compose: profile, my-requests, notifications | Missing / compose        | P0       | 3d   |
| 21  | Explore Home                   | `/(tabs)/home`                         | Partial        | `availability/browse`, tour-packages, rules                       | Exists                   | P1       | 2d   |
| 22  | Appointment Slots              | `/(tabs)/slots`                        | Not integrated | availability, my-requests, notify                                 | Exists                   | P0       | 2.5d |
| 23  | Choose Slot Service            | `/slots/choose-service`                | Not integrated | pricing calculate                                                 | Exists                   | P0       | 1d   |
| 24  | Booking Details                | `/slots/booking-details`               | Not integrated | calendar, create travel request                                   | Exists                   | P0       | 2d   |
| 25  | Alert Details                  | `/slots/alert-details`                 | Not integrated | notify subscription                                               | Exists                   | P1       | 1d   |
| 26  | Get Slot Alert                 | `/slots/get-slot-alert`                | Not integrated | notify + payment                                                  | Exists                   | P1       | 2d   |
| 27  | Activate Slot Monitoring       | `/slots/activate-slot-monitoring`      | Not integrated | notify                                                            | Exists                   | P1       | 1d   |
| 28  | Review Slot Alert Pay          | `/slots/review-slot-alert-pay`         | Not integrated | Stripe                                                            | Exists                   | P1       | 2d   |
| 29  | Slot Alert Success             | `/slots/slot-alert-success`            | Not integrated | verify payment                                                    | Exists                   | P1       | 0.5d |
| 30  | Review Slot Booking Pay        | `/slots/review-slot-booking-pay`       | Not integrated | Stripe                                                            | Exists                   | P0       | 2d   |
| 31  | Slot Booking Success           | `/slots/slot-booking-success`          | Not integrated | request detail                                                    | Exists                   | P0       | 0.5d |
| 32  | Docs Home                      | `/(tabs)/docs`                         | Not integrated | my-requests, documents                                            | Exists                   | P1       | 2d   |
| 33  | Application Documents Details  | `/docs/application-details`            | Not integrated | request + documents + download URLs                               | Exists                   | P1       | 2d   |
| 34  | Profile Main                   | `/(tabs)/profile`                      | Partial        | profile, my-requests, logout                                      | Exists                   | P0       | 2d   |
| 35  | Payment & Invoice              | `/profile/payment-invoice`             | Not integrated | my-payments, invoice PDF                                          | Exists                   | P1       | 2d   |
| 36  | Wallet                         | `/profile/wallet`                      | Not integrated | documents/user, upload                                            | Exists                   | P1       | 2.5d |
| 37  | Saved Travellers               | `/profile/travellers`                  | Not integrated | **Missing saved-travellers API**                                  | **Missing**              | P1       | 3d\* |
| 38  | Security & Privacy             | `/profile/security-privacy`            | Partial        | reset password, delete user                                       | Exists                   | P2       | 1d   |
| 39  | Help & Support                 | `/profile/help-support`                | Not integrated | contacts (optional), static FAQ OK                                | Exists                   | P2       | 0.5d |
| 40  | About                          | `/profile/about`                       | N/A            | —                                                                 | —                        | —        | —    |
| 41  | Appointment Checklist          | `/appointment-checklist`               | Not integrated | documents + request status                                        | Exists                   | P1       | 1.5d |
| 42  | Application About You          | `/application/about-you` step 1        | Not integrated | travelers_details sync                                            | Exists                   | P0       | 2d   |
| 43  | Application Passport           | step 2                                 | Not integrated | documents + OCR                                                   | Exists                   | P0       | 2d   |
| 44  | Application Work & Funds       | step 3                                 | Not integrated | general_information                                               | Exists                   | P0       | 1.5d |
| 45  | Application Trip Details       | step 4                                 | Not integrated | visa_details                                                      | Exists                   | P0       | 1.5d |
| 46  | Application Stay & Contacts    | step 5                                 | Not integrated | general_information                                               | Exists                   | P0       | 1.5d |
| 47  | Application Documents          | step 6                                 | Not integrated | documents presign/upload                                          | Exists                   | P0       | 2.5d |
| 48  | Application Review             | step 7                                 | Not integrated | sync-review, submit                                               | Exists                   | P0       | 2d   |

\* Traveller screen requires **new backend endpoint** or product decision to scope travellers per request only.

**Rough total:** ~62 developer-days (single dev) ≈ **12–13 weeks** for full checklist.  
**P0 items only:** ~35 developer-days ≈ **7 weeks** (1 dev) or **3.5 weeks** (2 devs).

---

## 9. Missing or New Backend Endpoints

| Endpoint                                             | Reason                                                                | Recommendation                                                      |
| ---------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `GET /api/home/dashboard` or `/api/mobile/dashboard` | Home tab needs aggregated greeting, active booking, readiness, alerts | **Create** BFF endpoint, or document compose pattern                |
| `GET/POST /api/user/travellers` (saved)              | Profile → Saved Travellers is global, not per-request                 | **Create** user-scoped traveller profiles                           |
| `POST /api/auth/change-password` (authenticated)     | Security screen "Change Password"                                     | **Optional** — reset flow works today                               |
| Mobile signup without reCAPTCHA                      | Native apps can't easily use web reCAPTCHA                            | **Backend config** — mobile client header bypass                    |
| Application step autosave                            | 7-step wizard needs incremental save                                  | **Optional** — use `PATCH travel-requests/{id}` or new sub-resource |
| In-app payment method tokens                         | UI shows UPI/Apple Pay/Google Pay                                     | **Use Stripe Payment Sheet** — no custom UPI backend                |
| `GET /api/explore/recommended`                       | Explore tab static destinations                                       | **Optional** — compose tour-packages + availability                 |

---

## 10. Architectural Concerns & Blockers

### 10.1 Blockers (must resolve before sprint)

1. **Payload mapping contract** — Mobile onboarding state ≠ `CreateTravelRequestModel`. Need shared TypeScript types or copy `visa-travel-request-payload.ts` from web.
2. **Payment return URLs** — Stripe web uses browser redirect; mobile needs deep links / universal links (`schengenvisa://payment/success`).
3. **Token refresh** — Without it, long sessions break mid-booking.
4. **travel_request_id lifecycle** — When to create request (before payment vs at order summary) must match web to avoid orphan bookings.
5. **reCAPTCHA policy** for mobile signup.
6. **Saved travellers product decision** — new API vs remove feature vs scope to active request.

### 10.2 Risks

| Risk                                         | Likelihood | Mitigation                                              |
| -------------------------------------------- | ---------- | ------------------------------------------------------- |
| Stripe mobile SDK + Expo config complexity   | High       | Spike in week 1; fallback to WebView checkout           |
| Application form field mismatch with backend | High       | Field-by-field audit against `CreateTravelRequestModel` |
| OCR latency on slow networks                 | Medium     | Progress UI + retry; keep manual edit path              |
| No E2E tests on mobile API layer             | High       | Add contract tests against staging backend              |
| Web and mobile pricing drift                 | Medium     | Single `price-preview` source of truth                  |
| Large SVG/assets in repo                     | Low        | Unrelated to API but affects build times                |

### 10.3 Inconsistencies (frontend ↔ backend)

| Topic              | Mobile                          | Backend / Web                               |
| ------------------ | ------------------------------- | ------------------------------------------- |
| Booking entity     | Local MMKV `activeApplication`  | `travel_requests` table                     |
| Travellers         | Global saved list in profile    | Per `travel_request_id` only                |
| Appointment slots  | Mock slot cards                 | `visa_appointments` calendar API            |
| Payment methods    | UPI / Apple Pay / Google Pay UI | Stripe / PayPal / Authorize.Net             |
| Application wizard | 7 independent local forms       | Embedded in travel request JSON             |
| Tour packages      | API client unused               | `/api/tour-packages` live                   |
| API versioning     | None (`/api/...`)               | Same — consistent ✅                        |
| Auth refresh       | Stored but unused               | `POST /api/auth/refresh` exists             |
| Document wallet    | Dedicated wallet UI             | `GET /api/documents/user/{id}`              |
| Slot router        | N/A                             | Dead `/api/appointment-slots` code — ignore |

---

## 11. Recommended Integration Approach

### Development environments — local vs QA vs production

Phase 0 says “point mobile at staging or local backend.” That does **not** mean you must use QA. It means: **pick one backend URL in `.env.development` and make sure the app can reach it.**

| Environment      | Example URL                             | When to use                                                                                                     |
| ---------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Local**        | `http://192.168.0.194:8000`             | **Default for day-to-day dev** — backend running on your PC (`schengen-visa-web`), phone/emulator on same Wi‑Fi |
| **QA / Staging** | `https://qa.schengenvisaitinerary.com`  | Shared test server — when local DB is empty, or you need same data as QA web team                               |
| **Production**   | `https://app.schengenvisaitinerary.com` | Release APK, real users, real payments — **not** for active integration dev                                     |

**Your current setup (correct for local dev):**

```env
# .env.development
EXPO_PUBLIC_API_BASE_URL=http://192.168.0.194:8000
```

The mobile app calls `http://192.168.0.194:8000/api/auth/login`, etc. No code change — only this env var switches backends.

#### How to run local backend + mobile together

1. **Start backend** on your machine (from `schengen-visa-web/backend`):

   ```bash
   uvicorn src.main:app --host 0.0.0.0 --port 8000 --reload
   ```

   `--host 0.0.0.0` is required so your phone can reach the PC (not only `127.0.0.1`).

2. **Find your PC’s LAN IP** (Windows: `ipconfig` → IPv4, e.g. `192.168.0.194`).

3. **Set that IP** in `.env.development` as `EXPO_PUBLIC_API_BASE_URL` (no trailing slash).

4. **Restart Expo** after any env change:

   ```bash
   npx expo start -c
   ```

5. **Device-specific URLs** (if local IP fails):
   - **Android emulator** (backend on same PC): `http://10.0.2.2:8000`
   - **iOS Simulator** (backend on same Mac): `http://127.0.0.1:8000`
   - **Physical phone**: must use PC LAN IP + same Wi‑Fi

6. **Verify**: open `http://192.168.0.194:8000/docs` in phone browser — if Swagger loads, mobile can hit the API.

#### When to switch away from local

| Situation                                                   | Use                      |
| ----------------------------------------------------------- | ------------------------ |
| Building auth, travel-requests, profile against your own DB | **Local** ✅             |
| Backend only on your laptop, no shared QA                   | **Local** ✅             |
| Testing Stripe webhooks / payment return URLs with team     | **QA**                   |
| QA has seed bookings; you don’t want to create data locally | **QA**                   |
| Testing production-like HTTPS / CORS                        | **QA** or tunnel (ngrok) |
| Play Store / production APK                                 | **Production**           |

**Summary:** For Phase 0 integration work, **local is fine and preferred** if `schengen-visa-web` runs on your machine. QA is optional — use it when you need a shared server, not instead of local by default.

---

### Phase 0 — Foundation (Days 1–3)

- [ ] **Confirm backend URL works** — local (`http://YOUR_LAN_IP:8000`) or QA; test login + `/docs` from device
- [ ] Wire `POST /api/auth/refresh` into `apiClient`
- [ ] Add `useUserProfile` query (`GET /api/user/profile`)
- [ ] Create `src/api/services/travelRequests.ts` (mirror `frontend/lib/travelRequestApi.ts`)
- [ ] Create `src/api/services/documents.ts`, `payments.ts`, `notifications.ts`
- [ ] Auth route guards for booking/payment flows

### Phase 1 — Core booking MVP (Days 4–10)

- [ ] Map onboarding MMKV → `POST /api/travel-requests`
- [ ] Integrate `price-preview` on order summary
- [ ] Stripe checkout (native or WebView) + verify session
- [ ] Replace `persistPaidHomeApplication()` with real payment confirmation
- [ ] `GET /api/travel-requests/my-requests` on home dashboard + profile
- [ ] Passport upload + OCR pipeline

### Phase 2 — Post-booking experience (Days 11–15)

- [ ] Application wizard ↔ `sync-review` + documents upload
- [ ] Docs tab from real requests + document downloads
- [ ] Payment history + invoice PDF in profile
- [ ] Wallet from `documents/user`
- [ ] FCM device token registration + notification inbox

### Phase 3 — Slots & explore (Days 16–20)

- [ ] Slots tab: availability browse + calendar + booking travel request
- [ ] Slot alert: `visa-appointments/notify` + payment
- [ ] Explore: availability browse / tour packages
- [ ] Appointment checklist from live document status

### Phase 4 — Polish & gaps (Days 21+)

- [ ] Saved travellers API (if approved) or UX change
- [ ] Home dashboard BFF endpoint (if approved)
- [ ] Security: delete account, change password
- [ ] Help contact form → `POST /api/contacts`
- [ ] Remove mock data files; feature flags for staged rollout

### Cross-cutting recommendations

1. **Share API types** — Publish OpenAPI client or shared package from backend.
2. **Single booking store** — Replace scattered MMKV flags with `travelRequestId`-centric store synced to API.
3. **React Query everywhere** — Match web caching patterns for countries/visa (already started).
4. **Deep linking** — Payment success/failure, email verification, password reset.
5. **Do not implement Razorpay/UPI natively** until product confirms; use Stripe's supported methods in India if needed.

---

## 12. Remaining Backend Integrations (Summary List)

### Must have (P0)

- [ ] Token refresh
- [ ] User profile read/update
- [ ] Travel request create + price preview + my-requests + detail
- [ ] Stripe payment create + verify
- [ ] Document presign / confirm / download
- [ ] Passport OCR
- [ ] Home dashboard data composition
- [ ] Application wizard data sync
- [ ] Slots availability + calendar + slot booking payment

### Should have (P1)

- [ ] Notifications (FCM register + inbox)
- [ ] Payment history + invoices
- [ ] Wallet documents
- [ ] Docs tab
- [ ] Slot alerts subscription
- [ ] Explore destinations from API
- [ ] Coupon apply/remove
- [ ] Appointment checklist

### Nice to have (P2)

- [ ] Saved travellers (needs new API)
- [ ] Home dashboard dedicated BFF
- [ ] Help contact form
- [ ] Tour packages on explore
- [ ] Delete account / change password UX
- [ ] Guest checkout OTP flow

---

## 13. Three-Week Timeline Assessment

### 13.1 What “done in 3 weeks” can mean

| Scope                                                                                                                | Achievable in 3 weeks? | Team        |
| -------------------------------------------------------------------------------------------------------------------- | ---------------------- | ----------- |
| **MVP core path:** auth hardening → onboarding booking → Stripe pay → view my booking on home/profile → passport OCR | **Yes, tight**         | 2 devs      |
| **Above + application wizard + docs tab + payments history**                                                         | **Stretch**            | 2 devs      |
| **Full 48-screen checklist**                                                                                         | **No**                 | 2 devs      |
| **Full checklist**                                                                                                   | **Maybe**              | 4 devs + QA |

### 13.2 Suggested 3-week plan (2 developers)

#### Week 1 — Foundation & booking draft

| Day | Dev A                                              | Dev B                                               |
| --- | -------------------------------------------------- | --------------------------------------------------- |
| 1–2 | Token refresh, profile API, API service layer      | Payload mapping spike (travel request); staging env |
| 3–4 | Onboarding → price-preview + create travel request | Passport presign + OCR integration                  |
| 5   | Order summary live pricing                         | Document service + error handling                   |

**Week 1 exit criteria:** Authenticated user can complete onboarding data entry and create a `travel_request` on staging.

#### Week 2 — Payments & home/profile

| Day | Dev A                                        | Dev B                                          |
| --- | -------------------------------------------- | ---------------------------------------------- |
| 1–3 | Stripe mobile checkout + verify + deep links | Home dashboard: my-requests + profile hero     |
| 4–5 | Replace all mock payment flags               | Application wizard steps 1–3 synced to request |

**Week 2 exit criteria:** End-to-end paid booking visible on dashboard; no MMKV `paymentCompleted` hack.

#### Week 3 — Application, docs, slots MVP

| Day | Dev A                                    | Dev B                                 |
| --- | ---------------------------------------- | ------------------------------------- |
| 1–2 | Application steps 4–7 + documents upload | Docs tab + payment history            |
| 3–4 | Slots calendar + slot booking payment    | FCM token + notification list (basic) |
| 5   | Bug bash, staging QA, P0 fixes           | Remove critical mock data paths       |

**Week 3 exit criteria:** Core loop demo-ready; P1 items roll to week 4+.

### 13.3 Dependencies before development starts

1. **Staging backend URL** accessible from mobile devices (LAN IP / tunnel / QA host).
2. **Stripe test keys** + mobile deep link scheme registered in Stripe dashboard.
3. **Google OAuth** SHA-1 / iOS URL schemes for auth (already documented in `.env.example`).
4. **Firebase** `google-services.json` / `GoogleService-Info.plist` for FCM.
5. **Product decisions:** saved travellers, home BFF, reCAPTCHA bypass, payment methods to support.
6. **Field mapping sign-off** between mobile lead and backend lead (`CreateTravelRequestModel`).
7. **QA test accounts** on staging with known bookings.

### 13.4 Major delay risks

| Risk                                                             | Impact                          |
| ---------------------------------------------------------------- | ------------------------------- |
| Stripe + Expo native module build issues                         | +3–5 days                       |
| Travel request payload mismatches causing silent data loss       | +3–7 days                       |
| No staging environment stable for mobile                         | +ongoing                        |
| Saved travellers required as-designed                            | +5 days backend + 3 days mobile |
| Application wizard scope creep (all embassy fields)              | +2 weeks                        |
| Apple App Store / Play billing policies if using external Stripe | Legal review                    |

### 13.5 Final assessment

| Question                                    | Answer                                                                                               |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Can **all** integrations finish in 3 weeks? | **No** — ~62 dev-days of work on checklist.                                                          |
| Can **MVP core journey** finish in 3 weeks? | **Yes, with 2 strong devs**, assuming dependencies resolved in week 0 and scope strictly held to P0. |
| Recommended deadline for full parity?       | **6–10 weeks** (2 devs) + 1 week QA hardening.                                                       |
| Biggest gap?                                | Mobile stores local mock state instead of `travel_request_id` as the single source of truth.         |

---

## 14. Reference Files

### Mobile

| Path                                                 | Purpose                    |
| ---------------------------------------------------- | -------------------------- |
| `src/api/client/createClient.ts`                     | HTTP client                |
| `src/features/auth/services/authApi.ts`              | Auth mutations             |
| `src/api/services/visaDetails.ts`                    | Integrated visa APIs       |
| `src/features/home/services/homeDashboardApi.ts`     | Dashboard stub             |
| `src/services/upload/uploadWithPresignedUrl.ts`      | Upload utility (unused)    |
| `schengen-visa-web/frontend/lib/travelRequestApi.ts` | **Copy patterns from web** |

### Backend

| Path                                                               | Purpose             |
| ------------------------------------------------------------------ | ------------------- |
| `backend/src/main.py`                                              | Router registration |
| `backend/src/modules/travel_request/travel_request_routes.py`      | Bookings            |
| `backend/src/modules/payment/payment_routes.py`                    | Payments            |
| `backend/src/modules/documents/document_routes.py`                 | Uploads             |
| `backend/src/modules/ocr/ocr_routes.py`                            | Passport OCR        |
| `backend/src/modules/visa_appointments/visa_appointment_routes.py` | Slots               |
| `backend/src/modules/notification/notification_routes.py`          | Push + inbox        |
| `http://localhost:8000/docs`                                       | OpenAPI explorer    |

---

## 15. Next Steps (After Approval)

1. Review this document with backend + product — confirm P0 scope and saved-travellers decision.
2. Run a **1-day mapping workshop** — onboarding store → `CreateTravelRequestModel` field by field.
3. Spike Stripe on Expo (dev build) before committing to week 2 timeline.
4. Create GitHub issues / Jira epics per Phase 0–3.
5. Begin implementation only after sign-off on this plan.

---

_Generated from static analysis of `schengen-visa-mobile` and `schengen-visa-web` repositories. Endpoint list should be validated against live OpenAPI at `/docs` on the target environment before implementation._

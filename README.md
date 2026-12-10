# MediCare Plus – React + Vite + JSX Healthcare & Online Pharmacy

Full multi-page healthcare clinic, online pharmacy, and `localStorage`-backed records application built with **React 18**, **React Router v6**, **Vite**, and **JSX**.

## Project Structure

```text
medicareplus/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── assets/
│       ├── icons/
│       ├── images/
│       └── logo/
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── data/
    │   └── catalog.js
    ├── context/
    │   └── StoreContext.jsx
    ├── styles/
    │   ├── style.css
    │   ├── animations.css
    │   └── responsive.css
    ├── components/
    │   ├── Icons.jsx
    │   ├── TopBar.jsx
    │   ├── Header.jsx
    │   ├── MobileDrawer.jsx
    │   ├── Footer.jsx
    │   ├── PageBanner.jsx
    │   ├── ProductCard.jsx
    │   ├── DoctorCard.jsx
    │   ├── AppointmentForm.jsx
    │   ├── NewsletterBanner.jsx
    │   ├── Modals.jsx
    │   ├── ToastRegion.jsx
    │   ├── BackToTop.jsx
    │   └── RevealSection.jsx
    └── pages/
        ├── HomePage.jsx
        ├── ShopMedicinesPage.jsx
        ├── ProductDetailsPage.jsx
        ├── CartPage.jsx
        ├── DoctorsPage.jsx
        ├── AppointmentsPage.jsx
        ├── HealthServicesPage.jsx
        ├── UploadPrescriptionPage.jsx
        ├── AboutPage.jsx
        ├── ContactPage.jsx
        ├── FaqsPage.jsx
        ├── TermsPage.jsx
        ├── PrivacyPage.jsx
        ├── UserDashboardPage.jsx
        └── OwnerDashboardPage.jsx
```

## Pages & Routes

- `/` — **Home Page** (All 10 reference sections faithfully recreated)
- `/shop-medicines` — **Shop Medicines** (Category filter, search, sorting, cart & wishlist)
- `/product/:id` — **Product Details** (Full description, composition, dosage/safety tabs, star ratings, customer reviews, review submission, and related products)
- `/cart` — **Shopping Cart & Checkout** (Quantity updates, item removal, clear cart, prescription alerts, and account-gated checkout)
- `/doctors` — **Visiting Doctors** (Specialty filter, schedules, and direct booking links)
- `/appointments` — **Appointments** (Validated booking form + recent saved bookings)
- `/health-services` — **Health Services** (Walk-in screenings & checkup request form)
- `/upload-prescription` — **Upload Prescription** (Image thumbnail & PDF upload saved to `localStorage`)
- `/about-us`, `/contact`, `/faqs`, `/terms`, `/privacy-policy` — **Clinic & Policy Inner Pages**
- `/user-dashboard` — **Protected Patient / User Dashboard** (Requires user login with `username` & `password`. Purchasing items, booking appointments, and uploading prescriptions require creating/signing into a user account; each user views only their own appointments, prescriptions, orders, reviews, wishlist, and profile settings.)
- `/admin` — **Protected Admin / Store Owner Dashboard** (Direct route only — no public links to `/admin` or `/user-dashboard` exist on the website. Supports adding visiting doctors, adding/deleting medicines and stock control, order fulfillment, Rx verification, and record moderation. Default Store Owner credentials: `owner@medicareplus.in` / `MediCareOwner@2026`.)

## Commands

```bash
npm install
npm run dev
npm run build
npm run preview
```

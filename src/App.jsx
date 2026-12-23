import React, { useRef, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { StoreProvider } from "./context/StoreContext";
import TopBar from "./components/TopBar";
import Header from "./components/Header";
import MobileDrawer from "./components/MobileDrawer";
import Footer from "./components/Footer";
import Modals from "./components/Modals";
import ToastRegion from "./components/ToastRegion";
import BackToTop from "./components/BackToTop";

import HomePage from "./pages/HomePage";
import ShopMedicinesPage from "./pages/ShopMedicinesPage";
import ProductDetailsPage from "./pages/ProductDetailsPage";
import CartPage from "./pages/CartPage";
import DoctorsPage from "./pages/DoctorsPage";
import AppointmentsPage from "./pages/AppointmentsPage";
import HealthServicesPage from "./pages/HealthServicesPage";
import UploadPrescriptionPage from "./pages/UploadPrescriptionPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import FaqsPage from "./pages/FaqsPage";
import TermsPage from "./pages/TermsPage";
import PrivacyPage from "./pages/PrivacyPage";
import UserDashboardPage from "./pages/UserDashboardPage";
import OwnerDashboardPage from "./pages/OwnerDashboardPage";
import StoreOwnerLogin from "./components/StoreOwnerLogin";
import UserAuthGate from "./components/UserAuthGate";
import { useStore } from "./context/StoreContext";

function ScrollToTopOnRoute() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function ProtectedUserRoute() {
  const { isUserAuthenticated } = useStore();
  return isUserAuthenticated ? <UserDashboardPage /> : <UserAuthGate />;
}

function ProtectedOwnerRoute() {
  const { isOwnerAuthenticated } = useStore();
  return isOwnerAuthenticated ? <OwnerDashboardPage /> : <StoreOwnerLogin />;
}

function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const hamburgerRef = useRef(null);

  return (
    <>
      <ScrollToTopOnRoute />
      <a className="skip-link" href="#main-content">Skip to main content</a>

      <TopBar />
      <Header
        drawerOpen={drawerOpen}
        onOpenDrawer={() => setDrawerOpen(true)}
        hamburgerRef={hamburgerRef}
      />
      <MobileDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        returnFocusRef={hamburgerRef}
      />

      <main id="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop-medicines" element={<ShopMedicinesPage />} />
          <Route path="/product/:id" element={<ProductDetailsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/doctors" element={<DoctorsPage />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/health-services" element={<HealthServicesPage />} />
          <Route path="/upload-prescription" element={<UploadPrescriptionPage />} />
          <Route path="/about-us" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faqs" element={<FaqsPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy-policy" element={<PrivacyPage />} />
          <Route path="/user-dashboard" element={<ProtectedUserRoute />} />
          <Route path="/admin" element={<ProtectedOwnerRoute />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>

      <Footer />
      <Modals />
      <ToastRegion />
      <BackToTop />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AppShell />
        <Analytics />
      </StoreProvider>
    </BrowserRouter>
  );
}

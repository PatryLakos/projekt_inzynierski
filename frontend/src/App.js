import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import { AuthProvider } from "./features/auth/AuthContext";
import { BookingProvider } from "./features/search/booking/BookingContext";
import HomePage from "./pages/HomePage";
import SearchPage from "./pages/SearchPage";
import OfferPage from "./pages/OfferPage";
import CheckoutPage from "./pages/CheckoutPage";
import CheckoutSuccess from "./pages/CheckoutSuccess";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AdminPage from './pages/AdminPage';
import AdminUsers from './pages/AdminUsers';
import AdminOffers from './pages/AdminOffers';
import AdminBookings from './pages/AdminBookings';
import AdminDepartures from './pages/AdminDepartures';
import AdminSupport from './pages/AdminSupport';
import ProfilePage from './pages/ProfilePage';
import FavoritesPage from './pages/FavoritesPage';
import MyBookingsPage from './pages/MyBookingsPage';
import MyBookingDetailsPage from './pages/MyBookingDetailsPage';
import CheckoutAddress from "./pages/CheckoutAddress";
import HelpFaqPage from './pages/HelpFaqPage';
import MySupportQuestions from './pages/MySupportQuestions';


export default function App() {
  return (
    <AuthProvider>
      <BookingProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/offer/:id" element={<OfferPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/checkout/success" element={<CheckoutSuccess />} />

            <Route path="*" element={<Navigate to="/" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/offers" element={<AdminOffers />} />
            <Route path="/admin/bookings" element={<AdminBookings />} />
            <Route path="/admin/departures" element={<AdminDepartures />} />
            <Route path="/admin/support" element={<AdminSupport />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/my-bookings" element={<MyBookingsPage />} />
            <Route path="/my-bookings/:id" element={<MyBookingDetailsPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/checkout/address" element={<CheckoutAddress />} />
            <Route path="/help" element={<HelpFaqPage />} />
            <Route path="/help/mine" element={<MySupportQuestions />} />
          </Route>
        </Routes>
      </BookingProvider>
    </AuthProvider>
  );
}

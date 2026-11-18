// src/pages/CheckoutAddress.jsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useBooking } from "../features/search/booking/BookingContext";

export default function CheckoutAddress() {
  const nav = useNavigate();
  const { selectedOffer } = useBooking();

  // jeśli ktoś wejdzie tu bez oferty – wracamy na stronę główną
  useEffect(() => {
    if (!selectedOffer) {
      nav("/", { replace: true });
    }
  }, [selectedOffer, nav]);

  if (!selectedOffer) return null;

  return (
    <section style={{ maxWidth: 960, margin: "0 auto", padding: "24px 0" }}>
      <h1>Dane adresowe</h1>
      <p style={{ marginTop: 8, color: "var(--muted)" }}>
        Tutaj dodamy formularz adresowy (ulica, kod, miasto itd.).
      </p>
    </section>
  );
}

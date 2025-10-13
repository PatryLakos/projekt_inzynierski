import { createContext, useContext, useEffect, useMemo, useState } from "react";

const BookingCtx = createContext(null);

export function BookingProvider({ children }) {
  const [selectedOffer, setSelectedOffer] = useState(() => {
    const raw = localStorage.getItem("booking:selectedOffer");
    return raw ? JSON.parse(raw) : null;
  });
  const [travellers, setTravellers] = useState([]);

  useEffect(() => {
    if (selectedOffer) {
      localStorage.setItem("booking:selectedOffer", JSON.stringify(selectedOffer));
    } else {
      localStorage.removeItem("booking:selectedOffer");
    }
  }, [selectedOffer]);

  const value = useMemo(() => ({
    selectedOffer,
    setSelectedOffer,
    travellers,
    setTravellers,
    clear() { setSelectedOffer(null); setTravellers([]); }
  }), [selectedOffer, travellers]);

  return <BookingCtx.Provider value={value}>{children}</BookingCtx.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingCtx);
  if (!ctx) throw new Error("useBooking must be used within BookingProvider");
  return ctx;
}

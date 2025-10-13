import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getOffer } from "../api/offers";
import { useNavigate } from "react-router-dom";
import { useBooking } from "../features/search/booking/BookingContext";


export default function OfferPage() {
  const { id } = useParams();
  const [offer, setOffer] = useState(null);
  const [error, setError] = useState("");
  const nav = useNavigate();
  const { setSelectedOffer } = useBooking();


  useEffect(() => {
    getOffer(id).then(setOffer).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p>Nie znaleziono oferty.</p>;
  if (!offer) return <p>Ładowanie…</p>;

  return (
    <section style={{ maxWidth: 960, margin: "0 auto", display: "grid", gap: 16 }}>
      <h1 style={{ marginBottom: 0 }}>{offer.title}</h1>
      <span style={{ color: "#666" }}>{offer.location}</span>
      <img
        src={offer.image}
        alt={offer.title}
        style={{ width: "100%", maxHeight: 420, objectFit: "cover", borderRadius: 10 }}
      />
      <p>{offer.description}</p>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <strong style={{ fontSize: 20 }}>{offer.price} zł</strong>
     <button
  onClick={() => { setSelectedOffer(offer); nav("/checkout"); }}
  style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ddd" }}
>
  Zarezerwuj
</button>
      </div>
    </section>
  );
}

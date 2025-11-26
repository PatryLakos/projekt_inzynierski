import { useLocation, useNavigate } from "react-router-dom";

export default function CheckoutSuccessPage() {
  const nav = useNavigate();
  const { state } = useLocation();
  const offer = state?.offer;
  const booking = state?.booking; // NEW

  // jeśli ktoś wejdzie tu "z palca" bez stanu – odsyłamy na główną
  if (!offer) {
    nav("/", { replace: true });
    return null;
  }

  return (
    <section
      className="container"
      style={{ maxWidth: 960, margin: "32px auto 40px" }}
    >
      <h1 style={{ marginBottom: 8 }}>Rezerwacja potwierdzona! 🎉</h1>
      <p style={{ color: "var(--muted)", marginBottom: 24 }}>
        Twoja rezerwacja została pomyślnie złożona.
        {booking?.id && <> Numer rezerwacji: <strong>{booking.id}</strong></>}
      </p>

      <div
        className="card"
        style={{
          borderRadius: 16,
          overflow: "hidden",
          display: "grid",
          gridTemplateColumns: "320px 1fr",
        }}
      >
        {/* TU JEST ZDJĘCIE OFERTY */}
        <div style={{ overflow: "hidden" }}>
          <img
            src={offer.image}
            alt={offer.title}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        </div>

        <div className="card-body" style={{ padding: 20, display: "grid", gap: 8 }}>
          <h2 style={{ margin: 0 }}>{offer.title}</h2>
          <p style={{ margin: 0, color: "var(--muted)" }}>{offer.location}</p>

          {offer.dateFrom && (
            <p style={{ margin: "8px 0 0" }}>
              <strong>Termin:</strong>{" "}
              {offer.dateFrom} {offer.dateTo ? `– ${offer.dateTo}` : ""}
            </p>
          )}

          <p style={{ margin: "4px 0 0" }}>
            <strong>Łączna cena:</strong>{" "}
            {Number(offer.total || offer.price || 0).toLocaleString("pl-PL")} zł
          </p>

          <div style={{ marginTop: 16, display: "flex", gap: 12 }}>
            <button
              className="button"
              onClick={() => nav("/", { replace: true })}
            >
              Wróć na stronę główną
            </button>
            <button
              className="button ghost"
              onClick={() => nav("/search")}
            >
              Szukaj kolejnych ofert
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

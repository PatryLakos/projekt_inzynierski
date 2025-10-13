import { useLocation, Link } from "react-router-dom";

export default function CheckoutSuccess() {
  const { state } = useLocation();
  const offer = state?.offer;
  return (
    <section style={{ maxWidth: 720, margin: "0 auto", textAlign: "center" }}>
      <h1>Rezerwacja przyjęta! 🎉</h1>
      {offer && (
        <>
          <p>Oferta: <strong>{offer.title}</strong></p>
          <img src={offer.image} alt="" style={{ width: "100%", maxWidth: 520, borderRadius: 8 }} />
        </>
      )}
      <p>Potwierdzenie wysłaliśmy na podany adres email.</p>
      <Link to="/">Wróć na stronę główną</Link>
    </section>
  );
}

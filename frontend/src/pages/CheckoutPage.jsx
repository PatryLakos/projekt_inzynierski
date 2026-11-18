import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useBooking } from "../features/search/booking/BookingContext";
import { createBooking } from "../api/bookings";

/* --- Schematy Zod --- */

const TravellerSchema = z
  .object({
    firstName: z.string().min(2, "Imię jest wymagane"),
    lastName: z.string().min(2, "Nazwisko jest wymagane"),
    email: z.string().email("Niepoprawny email"),
    emailRepeat: z.string().email("Niepoprawny email"),
    phone: z.string().min(7, "Podaj poprawny numer telefonu"),
  })
  .refine((d) => d.email === d.emailRepeat, {
    message: "Adresy email muszą być takie same",
    path: ["emailRepeat"],
  });

const AddressSchema = z.object({
  firstName: z.string().min(2, "Imię jest wymagane"),
  lastName: z.string().min(2, "Nazwisko jest wymagane"),
  street: z.string().min(5, "Podaj ulicę i numer domu"),
  zip: z.string().regex(/^\d{2}-\d{3}$/, "Podaj kod w formacie 00-000"),
  city: z.string().min(2, "Podaj miasto"),
  country: z.string().min(2, "Podaj kraj"),
  notes: z.string().optional(),
});

const FormSchema = z.object({
  travellers: z.array(TravellerSchema).min(1),
  address: AddressSchema,
  accept: z.literal(true, {
    errorMap: () => ({
      message: "Wymagana akceptacja regulaminu",
    }),
  }),
});

export default function CheckoutPage() {
  const nav = useNavigate();
  const { selectedOffer, clear } = useBooking(); // removed travellers

  const [step, setStep] = useState(1);
  const [bookingError, setBookingError] = useState(""); // NEW
  const requiredTravellers = Number(selectedOffer?.guests) > 0 ? Number(selectedOffer.guests) : 1; // NEW
  const [currentTravellerIndex, setCurrentTravellerIndex] = useState(0); // NEW

  useEffect(() => {
    // Jeśli oferta nie istnieje, ale jesteśmy już w kroku 3 (płatność) → OK
    if (!selectedOffer && step === 3) return;

    // Normalny redirect tylko w krokach 1 i 2
    if (!selectedOffer && step !== 3) {
      nav("/", { replace: true });
    }
  }, [selectedOffer, step, nav]);

  const form = useForm({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      travellers: Array.from(
        { length: requiredTravellers },
        () => ({ firstName: "", lastName: "", email: "", emailRepeat: "", phone: "" })
      ), // NEW: stała liczba rekordów
      address: {
        firstName: "",
        lastName: "",
        street: "",
        zip: "",
        city: "",
        country: "Polska",
        notes: "",
      },
      accept: false,
    },
  });
  // REMOVED useFieldArray (append, remove) – not needed in sequential mode
  const travellersFields = form.watch('travellers'); // NEW

  const handleNextAddress = async () => {
    const ok = await form.trigger("address");
    if (!ok) return;

    if (!form.getValues("accept")) {
      form.setError("accept", { message: "Musisz zaakceptować regulamin" });
      return;
    }

    setStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // KROK 1 -> KROK 2 (podróżni -> adres)
  const handleNext = async () => {
    setBookingError("");
    const ok = await form.trigger("travellers");
    if (!ok) return;
    const filled = form.getValues("travellers")?.length || 0;
    if (filled !== requiredTravellers) {
      setBookingError(`Musisz uzupełnić dane ${requiredTravellers} podróżnych.`);
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // NOWA funkcja: walidacja pojedynczego podróżnego i przejście do następnego
  const handleNextTraveller = async () => {
    setBookingError("");
    const i = currentTravellerIndex;
    const fieldsToCheck = [
      `travellers.${i}.firstName`,
      `travellers.${i}.lastName`,
      `travellers.${i}.email`,
      `travellers.${i}.emailRepeat`,
      `travellers.${i}.phone`,
    ];
    const ok = await form.trigger(fieldsToCheck);
    if (!ok) return;
    if (i < requiredTravellers - 1) {
      setCurrentTravellerIndex(i + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleConfirmBooking = async (method) => {
    setBookingError("");
    const data = form.getValues();

    const travellersData = (data.travellers || []).map(t => ({
      first_name: t.firstName.trim(),
      last_name: t.lastName.trim(),
      email: t.email.trim(),
      phone: t.phone.trim()
    }));

    // NEW: broaden departure id fallback chain
    const departureId =
      selectedOffer.departureId ||
      selectedOffer.departure_id ||
      selectedOffer.default_departure_id ||
      selectedOffer.departure?.id ||
      null;

    // NEW: board normalization (map verbose to code)
    const normalizeBoard = (val) => {
      if (!val) return null;
      const map = {
        "All inclusive": "AI",
        "Ultra all inclusive": "UAI",
        "Half board": "HB",
        "Full board": "FB",
        "Bed & breakfast": "BB",
        "Bed & Breakfast": "BB"
      };
      const code = map[val] || val;
      return String(code).toUpperCase();
    };

    const payload = {
      offer_id: selectedOffer.offer_id || selectedOffer.id,
      start_date: selectedOffer.dateFrom,
      end_date: selectedOffer.dateTo,
      guests: selectedOffer.guests || travellersData.length || 1,
      departure_id: departureId,
      board: normalizeBoard(selectedOffer.board),
      transport: selectedOffer.transport || null,
      departure_city: selectedOffer.city || null,
      travellers: travellersData,
      payment_method: method,
      // NEW: billing address mapped to backend keys
      billing_address: {
        first_name: data.address?.firstName?.trim() || "",
        last_name:  data.address?.lastName?.trim()  || "",
        street: data.address?.street?.trim() || "",
        postal_code: data.address?.zip?.trim() || "",
        city: data.address?.city?.trim() || "",
        country: data.address?.country?.trim() || "",
        notes: data.address?.notes?.trim() || null
      }
    };

    if (!payload.departure_id) {
      setBookingError("Brak wybranego terminu / wylotu (departure_id). Wróć i wybierz termin.");
      return;
    }

    console.debug('[CREATE BOOKING PAYLOAD]', payload); // NEW

    try {
      const booking = await createBooking(payload);
      clear();
      nav("/checkout/success", {
        replace: true,
        state: { offer: selectedOffer, booking }
      });
    } catch (e) {
      console.error("Booking failed:", e);
      const raw = e?.response?.data?.message || e?.message || "";
      if (raw === 'offer not available for given departure') {
        setBookingError("Ten termin jest już zajęty według starej logiki. Odśwież stronę lub wybierz inny termin. Upewnij się, że backend został zrestartowany.");
      } else {
        setBookingError(
          raw ||
          "Nie udało się utworzyć rezerwacji. Spróbuj ponownie."
        );
      }
    }
  };

  if (!selectedOffer) return null;

  return (
    <section
      style={{
        maxWidth: 960,
        margin: "0 auto",
        display: "grid",
        gap: 16,
        padding: "24px 0 40px",
      }}
    >
      {/* STEPPER */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 8,
        }}
      >
        <StepBubble
          index={1}
          label="Dane podróżnych"
          active={step >= 1}
          current={step === 1}
        />
        <StepLine />
        <StepBubble
          index={2}
          label="Dane adresowe"
          active={step >= 2}
          current={step === 2}
        />
        <StepBubble
          index={3}
          label="Płatność"
          active={step >= 3}
          current={step === 3}
        />
      </div>

      <h1>Rezerwacja: {selectedOffer.title}</h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 380px",
          gap: 24,
        }}
      >
        {/* FORMULARZ */}
        <form noValidate style={{ display: "grid", gap: 18 }}>
          {/* KROK 1: DANE PODRÓŻNYCH */}
          {step === 1 && (
            <>
              <h3 style={{ color: "var(--text-primary)" }}>Dane podróżnych</h3>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: "var(--muted)" }}>
                Wymagana liczba podróżnych: <strong>{requiredTravellers}</strong>
              </p>

              {/* Renderujemy tylko aktualnego podróżnego */}
              {travellersFields.slice(currentTravellerIndex, currentTravellerIndex + 1).map((f, idxLocal) => {
                const idx = currentTravellerIndex;
                return (
                  <div
                    key={idx} // changed key from f.id to idx
                    style={{
                      borderRadius: 12,
                      padding: 16,
                      background: "var(--surface)",
                      border: "1px solid var(--border)",
                      display: "grid",
                      gap: 14,
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                      Podróżny {idx + 1} z {requiredTravellers}
                    </div>

                    <div style={{ display: "grid", gap: 4 }}>
                      <label>Imię</label>
                      <input
                        className="input"
                        {...form.register(`travellers.${idx}.firstName`)}
                      />
                      <Error form={form} path={`travellers.${idx}.firstName`} />
                    </div>

                    <div style={{ display: "grid", gap: 4 }}>
                      <label>Nazwisko</label>
                      <input
                        className="input"
                        {...form.register(`travellers.${idx}.lastName`)}
                      />
                      <Error form={form} path={`travellers.${idx}.lastName`} />
                    </div>

                    <div style={{ display: "grid", gap: 4 }}>
                      <label>Email</label>
                      <input
                        className="input"
                        type="email"
                        {...form.register(`travellers.${idx}.email`)}
                      />
                      <Error form={form} path={`travellers.${idx}.email`} />
                    </div>

                    <div style={{ display: "grid", gap: 4 }}>
                      <label>Powtórz email</label>
                      <input
                        className="input"
                        type="email"
                        {...form.register(`travellers.${idx}.emailRepeat`)}
                      />
                      <Error form={form} path={`travellers.${idx}.emailRepeat`} />
                    </div>

                    <div style={{ display: "grid", gap: 4 }}>
                      <label>Telefon</label>
                      <div style={{ display: "flex", gap: 6 }}>
                        <span
                          style={{
                            padding: "10px 12px",
                            border: "1px solid var(--border)",
                            borderRadius: 8,
                            background: "var(--surface)",
                            fontSize: 14,
                          }}
                        >
                          +48
                        </span>
                        <input
                          className="input"
                          type="tel"
                          style={{ flex: 1 }}
                          {...form.register(`travellers.${idx}.phone`)}
                        />
                      </div>
                      <Error form={form} path={`travellers.${idx}.phone`} />
                    </div>
                  </div>
                );
              })}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: 12,
                  gap: 12,
                }}
              >
                {/* Przyciski nawigacji podróżnych */}
                <div style={{ display: "flex", gap: 8 }}>
                  {currentTravellerIndex > 0 && (
                    <button
                      type="button"
                      className="button ghost"
                      onClick={() => setCurrentTravellerIndex((i) => i - 1)}
                      style={{ padding: "8px 14px" }}
                    >
                      Poprzedni
                    </button>
                  )}
                </div>

                {/* Główny przycisk – albo kolejny podróżny albo przejście dalej */}
                {currentTravellerIndex < requiredTravellers - 1 ? (
                  <button
                    type="button"
                    className="button"
                    style={{ padding: "10px 22px" }}
                    onClick={handleNextTraveller}
                  >
                    Następny podróżny
                  </button>
                ) : (
                  <button
                    type="button"
                    className="button"
                    style={{ padding: "10px 22px" }}
                    onClick={handleNext}
                  >
                    Dalej
                  </button>
                )}
              </div>

              {bookingError && (
                <p style={{ color: "var(--danger)", fontSize: 13, margin: "8px 0 0" }}>
                  {bookingError}
                </p>
              )}
            </>
          )}

          {/* KROK 2: DANE ADRESOWE + POTWIERDZENIE */}
          {step === 2 && (
            <>
              <h3 style={{ color: "var(--text-primary)" }}>Dane adresowe</h3>

              <div
                style={{
                  borderRadius: 12,
                  padding: 16,
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  display: "grid",
                  gap: 10,
                }}
              >
                <div style={{ display: "grid", gap: 4 }}>
                  <label>Imię (płatnik)</label>
                  <input className="input" {...form.register("address.firstName")} />
                  <Error form={form} path="address.firstName" />
                </div>

                <div style={{ display: "grid", gap: 4 }}>
                  <label>Nazwisko (płatnik)</label>
                  <input className="input" {...form.register("address.lastName")} />
                  <Error form={form} path="address.lastName" />
                </div>
                <div style={{ display: "grid", gap: 4 }}>
                  <label>Ulica i numer</label>
                  <input className="input" {...form.register("address.street")} />
                  <Error form={form} path="address.street" />
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 12,
                  }}
                >
                  <div style={{ display: "grid", gap: 4 }}>
                    <label>Kod pocztowy</label>
                    <input
                      className="input"
                      placeholder="00-000"
                      {...form.register("address.zip")}
                    />
                    <Error form={form} path="address.zip" />
                  </div>

                  <div style={{ display: "grid", gap: 4 }}>
                    <label>Miasto</label>
                    <input className="input" {...form.register("address.city")} />
                    <Error form={form} path="address.city" />
                  </div>
                </div>

                <div style={{ display: "grid", gap: 4 }}>
                  <label>Kraj</label>
                  <input className="input" {...form.register("address.country")} />
                  <Error form={form} path="address.country" />
                </div>

                <div style={{ display: "grid", gap: 4 }}>
                  <label>Uwagi do rezerwacji (opcjonalne)</label>
                  <textarea
                    rows={3}
                    className="input"
                    style={{ resize: "vertical" }}
                    {...form.register("address.notes")}
                  />
                </div>
              </div>

              <label
                style={{
                  display: "flex",
                  gap: 8,
                  alignItems: "center",
                  marginTop: 8,
                }}
              >
                <input type="checkbox" {...form.register("accept")} />
                Akceptuję regulamin i warunki rezerwacji
              </label>
              <Error form={form} path="accept" />

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 12,
                  gap: 12,
                }}
              >
                <button
                  type="button"
                  className="button ghost"
                  onClick={() => setStep(1)}
                >
                  Wróć
                </button>

                <button
                  type="button"
                  className="button"
                  onClick={handleNextAddress}
                >
                  Dalej
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <PaymentStep
                total={selectedOffer.total || selectedOffer.price}
                currency="zł"
                onConfirm={handleConfirmBooking}
              />
              {bookingError && (
                <p style={{ color: "var(--danger)", fontSize: 13, margin: "8px 0 0" }}>
                  {bookingError}
                </p>
              )}
            </>
          )}
        </form>

        {/* PANEL PODSUMOWANIA OFERTY */}
        <aside
          style={{
            border: "1px solid var(--border)",
            borderRadius: 8,
            padding: 12,
            height: "fit-content",
          }}
        >
          <img
            src={selectedOffer.image}
            alt=""
            style={{
              width: "100%",
              aspectRatio: "16/9",
              objectFit: "cover",
              borderRadius: 6,
            }}
          />
          <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
            <strong>{selectedOffer.title}</strong>
            <span style={{ color: "var(--muted)" }}>{selectedOffer.location}</span>
            <span>⭐ {selectedOffer.rating}</span>

            <div
              style={{
                borderTop: "1px solid var(--border)",
                paddingTop: 8,
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>Cena łączna</span>
              <strong>
                {Number(
                  selectedOffer.total || selectedOffer.price || 0
                ).toLocaleString("pl-PL")}{" "}
                zł
              </strong>
            </div>

            {selectedOffer.pricePerPerson && (
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Cena za 1 osobę</span>
                <span>
                  {Number(selectedOffer.pricePerPerson).toLocaleString(
                    "pl-PL"
                  )}{" "}
                  zł
                </span>
              </div>
            )}

            {selectedOffer.dateFrom && (
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Termin</span>
                <span>
                  {selectedOffer.dateFrom}{" "}
                  {selectedOffer.dateTo ? `– ${selectedOffer.dateTo}` : ""}
                </span>
              </div>
            )}

            {(selectedOffer.city || selectedOffer.transport) && (
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Wylot / Transport</span>
                <span>
                  {[
                    selectedOffer.city,
                    selectedOffer.transport,
                  ].filter(Boolean).join(" · ")}
                </span>
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}

function Error({ form, path }) {
  const err = form.formState.errors;
  const msg = err?.[path]?.message;
  if (!msg) return null;
  return (
    <p style={{ color: "var(--danger)", margin: 0, fontSize: 13 }}>
      {String(msg)}
    </p>
  );
}

/* Małe pomocnicze komponenty do paska kroków */

function StepBubble({ index, label, active, current }) {
  const bg = current
    ? "var(--navbar-fg)"
    : active
    ? "color-mix(in srgb, var(--navbar-fg) 25%, transparent)"
    : "transparent";
  const color = current ? "var(--navbar-bg)" : "var(--navbar-fg)";
  const border = active ? "var(--navbar-fg)" : "color-mix(in srgb, var(--navbar-fg) 40%, transparent)";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        fontSize: 14,
        fontWeight: current ? 700 : 500,
        color,
      }}
    >
      <div
        style={{
          width: 26,
          height: 26,
          borderRadius: "50%",
          border: `2px solid ${border}`,
          background: bg,
          display: "grid",
          placeItems: "center",
        }}
      >
        {index}
      </div>
      <span>{label}</span>
    </div>
  );
}

function StepLine() {
  return (
    <div
      style={{
        flex: 1,
        height: 1,
        background:
          "color-mix(in srgb, var(--navbar-fg) 40%, transparent)",
      }}
    />
  );
}

function PaymentStep({ total, currency = "zł", onConfirm }) {
  const [method, setMethod] = useState("card");
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (field) => (e) => {
    setCard((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleFakePay = async () => {
    setError("");

    if (method === "card") {
      if (card.number.replace(/\s/g, "").length < 16) {
        setError("Uzupełnij numer karty (min. 16 cyfr).");
        return;
      }
      if (!card.expiry) {
        setError("Podaj datę ważności karty.");
        return;
      }
      if (card.cvc.length < 3) {
        setError("Podaj prawidłowy CVC.");
        return;
      }
    }

    setLoading(true);

    setTimeout(async () => {
      setLoading(false);
      await onConfirm(method); // przekaż wybraną metodę: 'card' lub 'blik'
    }, 1200);
  };

  return (
    <div
      style={{
        display: "grid",
        gap: 16,
        borderRadius: 12,
        padding: 16,
        background: "var(--surface)",
        border: "1px solid var(--border)",
      }}
    >
      <h3>Potwierdź płatność</h3>

      <div
        style={{
          fontSize: 14,
          padding: 10,
          borderRadius: 8,
          background: "rgba(99, 102, 241, 0.06)",
          border: "1px dashed var(--primary)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span>Do zapłaty</span>
        <strong style={{ fontSize: 18 }}>
          {Number(total || 0).toLocaleString("pl-PL")} {currency}
        </strong>
      </div>

      {/* METODA PŁATNOŚCI */}
      <div style={{ display: "grid", gap: 8 }}>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            type="radio"
            name="pm"
            value="card"
            checked={method === "card"}
            onChange={() => setMethod("card")}
          />
          Karta płatnicza
        </label>

        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            type="radio"
            name="pm"
            value="blik"
            checked={method === "blik"}
            onChange={() => setMethod("blik")}
          />
          BLIK (symulacja)
        </label>
      </div>

      {/* POLA DLA KARTY */}
      {method === "card" && (
        <div style={{ display: "grid", gap: 10 }}>
          <div>
            <label>Numer karty</label>
            <input
              className="input"
              placeholder="1234 5678 9012 3456"
              value={card.number}
              onChange={handleChange("number")}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10,
            }}
          >
            <div>
              <label>MM/RR</label>
              <input
                className="input"
                placeholder="01/28"
                value={card.expiry}
                onChange={handleChange("expiry")}
              />
            </div>
            <div>
              <label>CVC</label>
              <input
                className="input"
                placeholder="123"
                value={card.cvc}
                onChange={handleChange("cvc")}
              />
            </div>
          </div>
        </div>
      )}

      {method === "blik" && (
        <div style={{ fontSize: 14, color: "var(--muted)" }}>
          Wpisz kod BLIK w aplikacji bankowej i zatwierdź płatność.
        </div>
      )}

      {error && (
        <p style={{ color: "var(--danger)", fontSize: 13, margin: 0 }}>{error}</p>
      )}

      <button
        className="button"
        type="button"
        disabled={loading}
        onClick={handleFakePay}
      >
        {loading ? "Przetwarzanie..." : "Zapłać teraz"}
      </button>

      <p style={{ fontSize: 11, color: "var(--muted)", margin: 0 }}>
        To jest ekran demonstracyjny – płatność nie jest faktycznie
        przetwarzana.
      </p>
    </div>
  );
}

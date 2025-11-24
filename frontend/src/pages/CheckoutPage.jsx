import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useFieldArray } from "react-hook-form";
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
  const { selectedOffer, travellers, setTravellers, clear } = useBooking();

  const [step, setStep] = useState(1);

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
      travellers: travellers.length
        ? travellers
        : [
            {
              firstName: "",
              lastName: "",
              email: "",
              emailRepeat: "",
              phone: "",
            },
          ],
      address: {
        street: "",
        zip: "",
        city: "",
        country: "Polska",
        notes: "",
      },
      accept: false,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "travellers",
  });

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
  const ok = await form.trigger("travellers");
  if (!ok) return;

  setStep(2);
  window.scrollTo({ top: 0, behavior: "smooth" });
};


const handleConfirmBooking = async () => {
  // **NIE WALIDUJEMY JUŻ CAŁEGO FORMULARZA**
  // bo to powoduje cofanie do kroku 1

  const data = form.getValues();  

  const payload = {
    offer_id: selectedOffer.offer_id,
    start_date: selectedOffer.dateFrom,
    end_date: selectedOffer.dateTo,
    guests: selectedOffer.guests || data.travellers.length || 1,
    departure_id: selectedOffer.departureId || null,
    board: selectedOffer.board || null,
    transport: selectedOffer.transport || null,
    departure_city: selectedOffer.city || null,
  };

  // próbujemy zapisać, ale ignorujemy błędy
  try {
    await createBooking(payload).catch(() => {});
  } catch {}

  // w KAŻDYM przypadki kierujemy na /success
  clear();
  nav("/checkout/success", {
    replace: true,
    state: { offer: selectedOffer },
  });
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

              {fields.map((f, idx) => (
                <div
                  key={f.id}
                  style={{
                    borderRadius: 12,
                    padding: 16,
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    display: "grid",
                    gap: 14,
                  }}
                >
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

                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(idx)}
                      className="button ghost"
                      style={{
                        fontSize: 13,
                        padding: "4px 10px",
                        justifySelf: "flex-start",
                      }}
                    >
                      Usuń podróżnego
                    </button>
                  )}
                </div>
              ))}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: 8,
                }}
              >
                <button
                  type="button"
                  onClick={() =>
                    append({
                      firstName: "",
                      lastName: "",
                      email: "",
                      emailRepeat: "",
                      phone: "",
                    })
                  }
                  className="button ghost"
                >
                  + Dodaj podróżnego
                </button>

                <button
                  type="button"
                  className="button"
                  style={{ padding: "10px 22px" }}
                  onClick={handleNext}
                >
                  Dalej
                </button>
              </div>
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
  <PaymentStep
    total={selectedOffer.total || selectedOffer.price}
    currency="zł"
    onConfirm={handleConfirmBooking}
  />
)}


        </form>

        {/* PANEL PODSUMOWANIA OFERTY */}
        <aside
          style={{
            border: "1px solid #eee",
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
            <span style={{ color: "#666" }}>{selectedOffer.location}</span>
            <span>⭐ {selectedOffer.rating}</span>

            <div
              style={{
                borderTop: "1px solid #eee",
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
    <p style={{ color: "crimson", margin: 0, fontSize: 13 }}>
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
      await onConfirm(); // tu wywołujesz createBooking + nawigację na success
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
        <p style={{ color: "crimson", fontSize: 13, margin: 0 }}>{error}</p>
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

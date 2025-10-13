import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useBooking } from "../features/search/booking/BookingContext";

const TravellerSchema = z.object({
  firstName: z.string().min(2, "Imię jest wymagane"),
  lastName: z.string().min(2, "Nazwisko jest wymagane"),
  email: z.string().email("Niepoprawny email"),
});

const FormSchema = z.object({
  travellers: z.array(TravellerSchema).min(1),
  accept: z.literal(true, { errorMap: () => ({ message: "Wymagana akceptacja regulaminu" }) }),
});

export default function CheckoutPage() {
  const nav = useNavigate();
  const { selectedOffer, travellers, setTravellers, clear } = useBooking();

  useEffect(() => {
    if (!selectedOffer) nav("/", { replace: true });
  }, [selectedOffer, nav]);

  const form = useForm({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      travellers: travellers.length ? travellers : [{ firstName: "", lastName: "", email: "" }],
      accept: false,
    },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "travellers" });

  const onSubmit = (data) => {
    setTravellers(data.travellers);
    clear();
    nav("/checkout/success", { replace: true, state: { offer: selectedOffer } });
  };

  if (!selectedOffer) return null;

  return (
    <section style={{ maxWidth: 960, margin: "0 auto", display: "grid", gap: 16 }}>
      <h1>Rezerwacja: {selectedOffer.title}</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 24 }}>
        <form onSubmit={form.handleSubmit(onSubmit)} style={{ display: "grid", gap: 12 }}>
          <h3>Dane podróżnych</h3>
          {fields.map((f, idx) => (
            <div key={f.id} style={{ border: "1px solid #eee", borderRadius: 8, padding: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label>Imię</label>
                  <input {...form.register(`travellers.${idx}.firstName`)} />
                  <Error form={form} path={`travellers.${idx}.firstName`} />
                </div>
                <div>
                  <label>Nazwisko</label>
                  <input {...form.register(`travellers.${idx}.lastName`)} />
                  <Error form={form} path={`travellers.${idx}.lastName`} />
                </div>
                <div style={{ gridColumn: "1 / span 2" }}>
                  <label>Email</label>
                  <input type="email" {...form.register(`travellers.${idx}.email`)} />
                  <Error form={form} path={`travellers.${idx}.email`} />
                </div>
              </div>
              {fields.length > 1 && (
                <button type="button" onClick={() => remove(idx)}>Usuń podróżnego</button>
              )}
            </div>
          ))}
          <button type="button" onClick={() => append({ firstName: "", lastName: "", email: "" })}>
            + Dodaj podróżnego
          </button>

          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input type="checkbox" {...form.register("accept")} />
            Akceptuję regulamin i warunki rezerwacji
          </label>
          <Error form={form} path="accept" />

          <button type="submit" style={{ padding: "10px 14px" }}>Potwierdź rezerwację</button>
        </form>

        <aside style={{ border: "1px solid #eee", borderRadius: 8, padding: 12, height: "fit-content" }}>
          <img src={selectedOffer.image} alt="" style={{ width: "100%", aspectRatio: "16/9", objectFit: "cover", borderRadius: 6 }} />
          <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
            <strong>{selectedOffer.title}</strong>
            <span style={{ color: "#666" }}>{selectedOffer.location}</span>
            <span>⭐ {selectedOffer.rating}</span>
            <div style={{ borderTop: "1px solid #eee", paddingTop: 8, display: "flex", justifyContent: "space-between" }}>
              <span>Cena</span>
              <strong>{selectedOffer.price} zł</strong>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

function Error({ form, path }) {
  const msg = form.formState.errors?.[path]?.message;
  if (!msg) return null;
  return <p style={{ color: "crimson", margin: 0 }}>{String(msg)}</p>;
}

import { useState } from "react";
import { http } from "../api/client";
import FAQ_SECTIONS from "../data/faq";   // sekcje FAQ przeniesione do src/data/faq

export default function HelpFaqPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState({
    loading: false,
    error: "",
    ok: false,
  });

  // który FAQ-item jest aktualnie rozwinięty
  const [openId, setOpenId] = useState(null);

  const validate = () => {
    if (!email || !email.includes("@"))
      return "Podaj poprawny adres email";
    if (!message || message.trim().length < 10)
      return "Wiadomość musi mieć co najmniej 10 znaków";
    return "";
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setStatus({ loading: false, error: err, ok: false });
      return;
    }
    setStatus({ loading: true, error: "", ok: false });

    try {
      await http.post("/support", {
        email: email.trim(),
        message: message.trim(),
      });

      setStatus({ loading: false, error: "", ok: true });
      setEmail("");
      setMessage("");
    } catch (e) {
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        "Nie udało się wysłać wiadomości";
      setStatus({ loading: false, error: msg, ok: false });
    }
  };

  return (
    <section
      className="container"
      style={{
        maxWidth: 820,
        margin: "0 auto",
        padding: "24px 0 32px",
      }}
    >
      <h1 style={{ marginTop: 0 }}>Pomoc i FAQ</h1>
      <p className="muted" style={{ marginTop: 4 }}>
        Masz pytanie? Wyślij je do administratora przez formularz.
      </p>

      <div style={{ marginTop: 8 }}>
        <a
          href="/help/mine"
          className="button ghost"
          style={{ padding: "6px 12px" }}
        >
          Moje pytania
        </a>
      </div>

      {/* Formularz kontaktowy */}
      <div className="card" style={{ marginTop: 16 }}>
        <form
          className="card-body"
          onSubmit={onSubmit}
          style={{ display: "grid", gap: 12 }}
        >
          <div style={{ display: "grid", gap: 6 }}>
            <label>Email</label>
            <input
              className="input"
              type="email"
              placeholder="twoj.email@przyklad.pl"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div style={{ display: "grid", gap: 6 }}>
            <label>Treść pytania</label>
            <textarea
              className="input"
              rows={6}
              placeholder="Opisz swoje pytanie lub problem..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          {status.error && (
            <p style={{ color: "var(--danger)", margin: 0 }}>
              {status.error}
            </p>
          )}
          {status.ok && (
            <p style={{ color: "var(--success)", margin: 0 }}>
              Wiadomość wysłana. Dziękujemy!
            </p>
          )}

          <div
            style={{
              display: "flex",
              gap: 8,
              justifyContent: "flex-end",
            }}
          >
            <button
              type="submit"
              className="button"
              disabled={status.loading}
            >
              {status.loading ? "Wysyłanie..." : "Wyślij pytanie"}
            </button>
          </div>
        </form>
      </div>

      {/* FAQ z sekcjami */}
      <div className="card" style={{ marginTop: 16 }}>
        <div
          className="card-body"
          style={{ display: "grid", gap: 12 }}
        >
          <strong>Najczęstsze pytania (FAQ)</strong>

          {FAQ_SECTIONS.map((section) => (
            <div key={section.id} style={{ marginTop: 12 }}>
              {/* Pasek z nazwą sekcji + emotka */}
              <h2
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 18,
                  margin: "8px 0 4px",
                  borderBottom: "1px solid var(--border)",
                  paddingBottom: 4,
                }}
              >
                <span style={{ fontSize: 22 }}>{section.emoji}</span>
                {section.title}
              </h2>

              {/* Pytania w danej sekcji */}
              {section.items.map((item) => {
                const isOpen = openId === item.id;

                return (
                  <div
                    key={item.id}
                    style={{
                      borderBottom: "1px solid var(--border)",
                      paddingBottom: 8,
                    }}
                  >
                    <div
                      onClick={() =>
                        setOpenId(isOpen ? null : item.id)
                      }
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        cursor: "pointer",
                        padding: "8px 0",
                        fontWeight: 600,
                      }}
                    >
                      <span>{item.question}</span>
                      <span
                        style={{
                          transform: isOpen
                            ? "rotate(180deg)"
                            : "rotate(0deg)",
                          transition: "0.2s",
                        }}
                      >
                        ▼
                      </span>
                    </div>

                    {isOpen && (
                      <p
                        className="muted"
                        style={{
                          marginTop: 6,
                          lineHeight: 1.5,
                          fontSize: 14,
                        }}
                      >
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          ))}

          {FAQ_SECTIONS.length === 0 && (
            <p className="muted">
              FAQ jest puste – dodaj sekcje i pytania w pliku
              <code> faqS.js</code>.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

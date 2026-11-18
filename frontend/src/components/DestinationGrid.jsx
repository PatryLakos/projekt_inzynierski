import { useNavigate } from "react-router-dom";
import { IconArrowRight } from "./Icons";

export default function DestinationGrid({ eyebrow, title, subtitle, items }) {
  const navigate = useNavigate();

  const handleClick = (name) => {
    if (!name) return;
    const params = new URLSearchParams({ q: name });
    navigate(`/search?${params.toString()}`);
  };

  return (
    <section className="section section-narrow destination-section">
      <div className="destination-head">
        <div>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="section-subtitle" style={{ margin: 0 }}>{subtitle}</p>}
        </div>
      </div>
      <div className="destination-grid">
        {items.map((item) => (
          <button
            key={item.name}
            type="button"
            className="destination-card"
            style={{ backgroundImage: `url(${item.image})` }}
            onClick={() => handleClick(item.name)}
            aria-label={`Szukaj ofert: ${item.name}`}
          >
            <div className="destination-overlay" />
            <span className="destination-name">
              {item.name}
              <span className="destination-arrow"><IconArrowRight /></span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

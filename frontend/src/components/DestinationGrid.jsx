import { useNavigate } from "react-router-dom";

export default function DestinationGrid({ title, items }) {
  const navigate = useNavigate();

  const handleClick = (name) => {
    if (!name) return;
    const params = new URLSearchParams({ q: name });
    navigate(`/search?${params.toString()}`);
  };

  return (
    <section className="section section-narrow destination-section">
      <h2 className="section-title">{title}</h2>
      <div className="destination-grid">
        {items.map((item) => (
          <button
            key={item.name}
            type="button"
            className="destination-card"
            style={{ backgroundImage: `url(${item.image})` }}
            onClick={() => handleClick(item.name)}
          >
            <div className="destination-overlay" />
            <span className="destination-name">{item.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

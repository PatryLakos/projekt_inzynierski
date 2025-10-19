export default function DestinationGrid({ title, items }) {
  return (
    <section className="section section-narrow destination-section">
      <h2 className="section-title">{title}</h2>
      <div className="destination-grid">
        {items.map((item) => (
          <div
            key={item.name}
            className="destination-card"
            style={{ backgroundImage: `url(${item.image})` }}
          >
            <div className="destination-overlay" />
            <span className="destination-name">{item.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

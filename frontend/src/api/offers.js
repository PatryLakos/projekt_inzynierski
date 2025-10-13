const OFFERS = [
  {
    id: "1",
    title: "Hotel Blue Lagoon",
    location: "Grecja, Rodos",
    price: 2899,
    rating: 4.5,
    image: "https://picsum.photos/seed/blue/640/360",
  },
  {
    id: "2",
    title: "City Break Barcelona",
    location: "Hiszpania, Barcelona",
    price: 1999,
    rating: 4.2,
    image: "https://picsum.photos/seed/barca/640/360",
  },
  {
    id: "3",
    title: "All Inclusive Antalya",
    location: "Turcja, Antalya",
    price: 2499,
    rating: 4.7,
    image: "https://picsum.photos/seed/antalya/640/360",
  },
];

// symulacja „zapytania” z filtrem po q
export function searchOffers({ q = "" }) {
  const term = q.toLowerCase();
  const filtered = OFFERS.filter(
    o =>
      o.title.toLowerCase().includes(term) ||
      o.location.toLowerCase().includes(term)
  );
  return new Promise((res) => setTimeout(() => res(filtered), 300));
}

export function getOffer(id) {
  const item = OFFERS.find(o => o.id === id);
  return new Promise((res, rej) =>
    setTimeout(() => (item ? res(item) : rej(new Error("Not found"))), 300)
  );
}
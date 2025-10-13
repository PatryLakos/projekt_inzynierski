import React from 'react';
import OfferCard from '../components/OfferCard';

const offers = [
  {
    id: 1,
    title: 'Hotel Słoneczny Brzeg',
    price: 3499,
    image: 'https://via.placeholder.com/300x200?text=Hotel+1',
    rating: 4.5,
    stars: 4,
    board: "All Inclusive"
  },
  {
    id: 2,
    title: 'Apartamenty Górskie',
    price: 2799,
    image: 'https://via.placeholder.com/300x200?text=Hotel+2',
    rating: 4.2,
    stars: 3,
    board: "Śniadania"
  },
  {
    id: 3,
    title: 'Resort nad Morzem',
    price: 3999,
    image: 'https://via.placeholder.com/300x200?text=Hotel+3',
    rating: 4.8,
    stars: 5,
    board: "All Inclusive"
  }
];

function SearchResultsPage() {
  return (
    <div style={{ padding: '2rem' }}>
      <h2>Wyniki wyszukiwania</h2>
      {offers.map((offer) => (
        <OfferCard
          key={offer.id}
          id={offer.id}
          title={offer.title}
          price={offer.price}
          image={offer.image}
          rating={offer.rating}
          stars={offer.stars}
          board={offer.board}
        />
      ))}
    </div>
  );
}

export default SearchResultsPage;

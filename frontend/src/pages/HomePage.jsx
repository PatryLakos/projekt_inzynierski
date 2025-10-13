import SearchForm from "../features/search/SearchForm";

export default function HomePage() {
  return (
    <section style={{ maxWidth: 960, margin: "0 auto" }}>
      <h1>Znajdź idealne wakacje</h1>
      <p>Wyszukaj hotele, wycieczki i pakiety.</p>
      <SearchForm />
    </section>
  );
}
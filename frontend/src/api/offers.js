const OFFERS = [
{
  id: "1",
  title: "Hotel Blue Lagoon",
  location: "Mauritius · Balaclava",
  price: 2899,
  rating: 4.5,
   reviews: [
    {
      id: "r1",
      author: "Kasia",
      date: "2025-05-02",
      rating: 4.8,
      text:
        "Hotel fantastyczny — świetna lokalizacja, bardzo dobre jedzenie i czyste pokoje. " +
        "Obsługa bardzo pomocna. Okolica spokojna, idealna na wypoczynek."
    },
    {
      id: "r2",
      author: "Michał",
      date: "2025-04-14",
      rating: 4.4,
      text:
        "Baseny i strefa SPA na plus. Plaża blisko, chociaż czasem tłoczno. " +
        "Pokój zadbany. Wieczorne animacje fajne, ale mogłyby być krótsze."
    },
    {
      id: "r3",
      author: "Ania",
      date: "2025-03-28",
      rating: 4.7,
      text:
        "Bardzo dobre śniadania, świeże owoce, spory wybór. " +
        "Świetna obsługa na recepcji, szybki check-in. Chętnie wrócimy."
    }
  ],

  lat: -20.444122596593477, 
  lon: 57.71729302250261,
  image: encodeURI("https://images.unsplash.com/photo-1513415431848-a433b3de449f?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2071"),
  description: `Uroczy i klimatyczny hotel położony w tropikalnym ogrodzie, zaledwie kilka kroków od piaszczystej plaży 
  z krystalicznie czystą wodą. Idealne miejsce dla tych, którzy marzą o egzotycznych wakacjach pełnych relaksu i słońca. 
  Na terenie obiektu znajdują się dwa przestronne baseny, aż dziewięć restauracji i sześć barów serwujących potrawy z różnych 
  stron świata, a także luksusowe centrum spa wykorzystujące naturalne produkty. 

  Goście chwalą Blue Lagoon za serdeczną obsługę, przytulne pokoje utrzymane w lokalnym stylu oraz dbałość o środowisko – 
  hotel wspiera lokalnych producentów i ogranicza użycie plastiku. 

  W cenie pobytu: przelot z Warszawy, transfer z lotniska, 7 noclegów, wyżywienie All Inclusive, leżaki i ręczniki na plaży. 
  Dodatkowo do dyspozycji: kort tenisowy, siłownia, sporty wodne (kajaki, paddleboard, nurkowanie), wieczorne animacje 
  oraz klub nocny tylko dla dorosłych. 

  Blue Lagoon to połączenie luksusu, przyrody i relaksu – idealne miejsce, by naprawdę odpocząć.`,
  
  amenities: [
    "Basen",
    "Plaża",
    "Wi-Fi",
    "All Inclusive",
    "SPA",
    "Sporty wodne",
    "Restauracje à la carte",
    "Animacje wieczorne",
    "Bar",
    "Parking"
  ],
  food: "All Inclusive – śniadania, obiady, kolacje w formie bufetu, przekąski i napoje bez ograniczeń.",
  attractions: [
  {
    title: "Ogród botaniczny Sir Seewoosagur Ramgoolam",
    distance: "7 km w linii prostej od hotelu",
    desc:
      "Jeden z najstarszych ogrodów botanicznych na świecie, słynący z ogromnych lilii wodnych i kolekcji palm. Możliwe zwiedzanie z przewodnikiem."
  },
  {
    title: "Aapravasi Ghat w Port Louis",
    distance: "8 km w linii prostej od hotelu",
    desc:
      "Zespół budowli z XIX w., wpisany na listę UNESCO. Ważne miejsce w historii wyspy i punkt obowiązkowy podczas zwiedzania stolicy."
  },
  {
    title: "Plaża Belle Mare",
    distance: "31 km w linii prostej od hotelu",
    desc:
      "Długa, piaszczysta plaża ze spokojnym zejściem do wody. Idealna do relaksu, snorkelingu i długich spacerów wzdłuż wybrzeża."
  },
  {
    title: "Park Narodowy Black River Gorges",
    distance: "35 km w linii prostej od hotelu",
    desc:
      "Największy park na Mauritiusie – szlaki widokowe, endemiczną roślinność i wodospady. Świetny wybór na półdniową wycieczkę."
  }
],
  

  transport: "Samolot z Warszawy · transfer w cenie",
  stayLength: "7 nocy"
},

  {
    id: "2",
    title: "City Break Barcelona",
    location: "Hiszpania · Barcelona",
    price: 1999,
    rating: 4.2,
    image: "https://picsum.photos/seed/barcelona/800/600",
    description: `Odkryj tętniącą życiem Barcelonę podczas 4-dniowego city breaka, 
    w którym połączysz relaks nad morzem z odkrywaniem jednego z najbardziej wyjątkowych miast w Europie. 
    Wylot z Warszawy i zakwaterowanie w 4-gwiazdkowym hotelu w samym sercu dzielnicy Eixample, zaledwie kilka minut spacerem 
    od słynnej ulicy Las Ramblas i zabytkowej dzielnicy gotyckiej. 

    W cenie pakietu: przelot w obie strony, 3 noclegi w komfortowym pokoju z łazienką i klimatyzacją, 
    codzienne śniadania w formie bufetu oraz transfer z lotniska do hotelu. 

    W czasie wolnym odwiedź zapierające dech w piersiach dzieła Antoniego Gaudíego — Sagradę Famílię, Park Güell 
    oraz Casa Batlló. Zrelaksuj się na plaży Barceloneta lub pospaceruj po tętniącym życiem targu La Boqueria. 
    Wieczorem skosztuj lokalnych tapas w jednej z klimatycznych knajpek w El Born i poczuj rytm katalońskiej fiesty.`,
  },
  { id:"3", title:"All Inclusive Antalya", location:"Turcja · Antalya", price:2499, rating:4.7, image:"https://picsum.photos/seed/antalya/800/600", description:"Resort z aquaparkiem i prywatną plażą." },
  { id:"4", title:"Wyspy Kanaryjskie – Teneryfa", location:"Hiszpania · Teneryfa", price:2699, rating:4.3, image:"https://picsum.photos/seed/tenerife/800/600", description:"Słoneczna Teneryfa, blisko plaży." },
  { id:"5", title:"Santorini Cliff Suites", location:"Grecja · Santorini", price:3599, rating:4.8, image:"https://picsum.photos/seed/santorini/800/600", description:"Białe domki, zachody słońca i widok na kalderę." },
  { id:"6", title:"Weekend w Rzymie", location:"Włochy · Rzym", price:1799, rating:4.4, image:"https://picsum.photos/seed/rome/800/600", description:"Koloseum, Watykan i świetna kuchnia." },
  { id:"7", title:"Paryż – Miasto Świateł", location:"Francja · Paryż", price:2199, rating:4.3, image:"https://picsum.photos/seed/paris/800/600", description:"Wieża Eiffla, Luwr i spacer nad Sekwaną." },
  { id:"8", title:"Bali Ubud Retreat", location:"Indonezja · Bali", price:4999, rating:4.9, image:"https://picsum.photos/seed/bali/800/600", description:"Tarasy ryżowe, świątynie i wellness." },
  { id:"9", title:"Maderyjski Raj", location:"Portugalia · Madera", price:3299, rating:4.6, image:"https://picsum.photos/seed/madeira/800/600", description:"Levada, wieczny maj i klify Cabo Girão." },
  { id:"10", title:"Lizbona & Sintra", location:"Portugalia · Lizbona", price:2399, rating:4.4, image:"https://picsum.photos/seed/lisbon/800/600", description:"Tramwaje 28, pastel de nata i pałace Sintry." },
  { id:"11", title:"Zanzibar AI Resort", location:"Tanzania · Zanzibar", price:5499, rating:4.7, image:"https://picsum.photos/seed/zanzibar/800/600", description:"Rafy koralowe, biały piasek i turkus oceanu." },
  { id:"12", title:"Dubai City & Beach", location:"ZEA · Dubaj", price:4199, rating:4.5, image:"https://picsum.photos/seed/dubai/800/600", description:"Burj Khalifa, pustynne safari i plaże JBR." }
];

export function searchOffers({ q = "" }) {
  const t = q.trim().toLowerCase();
  const list = OFFERS.filter(
    o => !t || o.title.toLowerCase().includes(t) || o.location.toLowerCase().includes(t)
  );
  return new Promise(res => setTimeout(() => res(list), 250));
}

export function getOffer(id) {
  const found = OFFERS.find(o => o.id === id);
  return new Promise((res, rej) =>
    setTimeout(() => (found ? res(found) : rej(new Error("Not found"))), 250)
  );
}

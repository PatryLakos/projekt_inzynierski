const OFFERS = [
  { id:"1", title:"Hotel Blue Lagoon", location:"Grecja · Rodos", price:2899, rating:4.5, image:"https://picsum.photos/seed/blue/800/600", description:"Hotel przy plaży, baseny, all inclusive. Transfer w cenie." },
  { id:"2", title:"City Break Barcelona", location:"Hiszpania · Barcelona", price:1999, rating:4.2, image:"https://picsum.photos/seed/barcelona/800/600", description:"3 noce w centrum, przelot i śniadania." },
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

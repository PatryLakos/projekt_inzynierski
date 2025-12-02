const FAQ_SECTIONS = [
  {
    id: "payments",
    title: "Płatności i faktury",
    emoji: "💳",
    items: [
      {
        id: "payment-terms",
        question: "Do kiedy muszę opłacić całość rezerwacji?",
        answer:
          "Zaliczka jest wymagana przy składaniu rezerwacji, a pozostała kwota powinna zostać uregulowana najpóźniej 21–30 dni przed wyjazdem."
      },
      {
        id: "payment-methods",
        question: "Jakie formy płatności są akceptowane?",
        answer:
          "Możesz zapłacić kartą, szybkim przelewem, BLIK-iem lub płatnościami internetowymi. Niektóre oferty pozwalają na płatność ratalną."
      },
      {
        id: "invoice",
        question: "Czy mogę otrzymać fakturę za wyjazd?",
        answer:
          "Tak, wystawiamy faktury imienne oraz firmowe. Opcję możesz zaznaczyć podczas rezerwacji."
      }
    ]
  },

  {
    id: "travel-docs",
    title: "Dokumenty i formalności",
    emoji: "📄",
    items: [
      {
        id: "documents",
        question: "Jakie dokumenty są potrzebne do podróży?",
        answer:
          "W zależności od kierunku wyjazdu: dowód osobisty (UE), paszport lub paszport z wizą."
      },
      {
        id: "passport-validity",
        question: "Jak długo paszport musi być ważny?",
        answer:
          "Najczęściej wymagane jest 6 miesięcy ważności paszportu od dnia powrotu."
      }
    ]
  },

  {
    id: "baggage",
    title: "Bagaż i lot",
    emoji: "🧳",
    items: [
      {
        id: "baggage-limit",
        question: "Ile bagażu mogę zabrać?",
        answer:
          "Zwykle 1 bagaż rejestrowany (15–23 kg) i 1 podręczny. Dokładne limit zależy od linii lotniczej."
      },
      {
        id: "sports",
        question: "Czy mogę zabrać sprzęt sportowy?",
        answer:
          "Tak, ale zwykle wymaga to wcześniejszego zgłoszenia i dopłaty zgodnej z regulaminem linii lotniczych."
      }
    ]
  },

  {
    id: "changes",
    title: "Zmiany i anulacje",
    emoji: "🔄",
    items: [
      {
        id: "cancellation",
        question: "W jakich sytuacjach wycieczka może zostać odwołana?",
        answer:
          "Wycieczka może zostać anulowana z powodu siły wyższej, braku minimalnej liczby uczestników lub problemów operacyjnych."
      },
      {
        id: "cancel-yourself",
        question: "Czy mogę samodzielnie anulować wyjazd?",
        answer:
          "Tak, ale mogą obowiązywać koszty anulacji zależne od organizatora i terminu wyjazdu."
      },
      {
        id: "change-date",
        question: "Czy mogę zmienić termin wyjazdu?",
        answer:
          "Zwykle tak — zmiana jest możliwa, ale może wymagać dopłaty."
      }
    ]
  },

  {
    id: "health",
    title: "Zdrowie i bezpieczeństwo",
    emoji: "🌍",
    items: [
      {
        id: "vaccines",
        question: "Czy potrzebuję szczepień przed wyjazdem?",
        answer:
          "W niektórych krajach szczepienia są wymagane lub zalecane. Sprawdź informacje medyczne dla swojego kierunku."
      },
      {
        id: "pregnancy",
        question: "Czy kobieta w ciąży może podróżować?",
        answer:
          "Większość linii lotniczych zezwala na lot do 28–32 tygodnia ciąży. Po tym etapie może być wymagane zaświadczenie lekarza."
      }
    ]
  }
];

export default FAQ_SECTIONS;

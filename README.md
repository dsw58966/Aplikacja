# Aplikacja: HomeVault

## Zespół

| Imię i nazwisko | GitHub | Moduł |
|---|---|---|
| Weronika Zielińska | @dsw58966 | Gwarancje, statystyki, strona główna |
| Danyl Takiullin | @Pro100D | Zakupy (lista, formularz, szczegóły), wybór adresu |

## Opis projektu

HomeVault to aplikacja internetowa, w której użytkownik zapisuje rzeczy, które kupił — na przykład laptop, telefon, pralkę czy słuchawki.
Przy każdej rzeczy można wpisać datę zakupu, cenę, sklep oraz długość gwarancji. Użytkownik może mieć kilka adresów (np. mieszkanie w mieście i dom rodzinny): przy dodawaniu zakupu wybiera, do którego adresu należy dana rzecz, a potem przegląda zakupy osobno dla każdego adresu i dla wybranego okresu. Aplikacja pokazuje, ile dni zostało do końca każdej gwarancji, i liczy wydatki.

## Dlaczego taka aplikacja

Paragony często giną albo blakną, a daty końca gwarancji trudno zapamiętać. HomeVault zbiera wszystkie zakupy w jednym miejscu i od razu pokazuje, które gwarancje niedługo się kończą.

## Technologia

Frontend + dane lokalne (localStorage): JavaScript, React, Vite, React Router.
Dane są zapisywane w przeglądarce użytkownika — aplikacja nie ma serwera ani bazy danych. Przy pierwszym uruchomieniu wczytują się przykładowe dane z `client/src/data/mock.js`.

## Funkcjonalności

| # | Funkcja | Właściciel | MoSCoW |
|---|---|---|---|
| 1 | Lista zakupów z filtrem | @Pro100D | MUST |
| 2 | Formularz dodawania i edycji | @Pro100D | MUST |
| 3 | Szczegóły zakupu | @Pro100D | MUST |
| 4 | Wybór adresu w nagłówku | @Pro100D | MUST |
| 5 | Gwarancje | @dsw58966 | MUST |
| 6 | Statystyki | @dsw58966 | MUST |
| 7 | Strona główna | @dsw58966 | MUST |
| 8 | Zarządzanie adresami (dodawanie, edycja, usuwanie) | — | COULD |
| 9 | Konto użytkownika (logowanie) | — | WONT |
| 10 | Dokumenty w chmurze (zdjęcia paragonów, faktury) | — | WONT |
| 11 | Powiadomienia i przypomnienia | — | WONT |

Funkcje WONT nie będą robione w tym semestrze (wymagają serwera).

### 1. Lista zakupów z filtrem — @Pro100D

**Co robi użytkownik:** przegląda swoje zakupy, wyszukuje rzecz po nazwie, w okienku „Filtry” wybiera kategorię i okres (od–do), sortuje po dacie albo cenie (ponowne kliknięcie odwraca kolejność) i usuwa filtry jednym kliknięciem. Widoczną listę może zapisać do pliku CSV (np. do Excela).

**Widok:** strona `/purchases` — pasek z wyszukiwarką, przyciskiem „Filtry (N)” (okienko z kategorią i okresem) i przełącznikiem sortowania „Data / Cena”; aktywne filtry widać pod paskiem jako tagi z „×” i „Wyczyść wszystko”. Niżej licznik „Znaleziono: N”, przycisk „Eksportuj CSV” i karty zakupów (nazwa, kategoria, data, cena, sklep, znacznik gwarancji, menu „⋮” ze „Szczegóły”, „Edytuj” i „Dodaj podobny”). Pusta lista pokazuje „Brak zakupów” i przycisk „+ Dodaj zakup”.

**Dane:** `getPurchases()` z `client/src/api/purchases.js` (localStorage). Filtry są zapisane w adresie strony, np. `/purchases?category=AGD&from=2026-01-01`. Plik CSV tworzy `client/src/utils/csv.js`.

**Najtrudniejsze:** kilka filtrów działających jednocześnie i zachowanie ich po odświeżeniu strony.

**Gotowe, gdy:**
- [x] lista pokazuje tylko zakupy z adresu wybranego w nagłówku,
- [x] wyszukiwarka, kategoria i daty od–do działają razem,
- [x] po odświeżeniu strony filtry zostają,
- [x] każdy filtr można usunąć osobno (tag „×”) albo wszystkie naraz, a brak wyników pokazuje komunikat,
- [x] plik CSV zawiera tylko zakupy widoczne na liście (z adresem, filtrami i sortowaniem), a polskie litery są w nim poprawne.

### 2. Formularz dodawania i edycji — @Pro100D

**Co robi użytkownik:** wpisuje nazwę, wybiera adres i kategorię, podaje datę zakupu, cenę, sklep i długość gwarancji w miesiącach. Zapisuje albo anuluje. Ten sam formularz służy do edycji i do „Dodaj podobny” — wtedy jest wypełniony danymi wybranego zakupu.

**Widok:** strony `/purchases/new`, `/purchases/new?copy=:id` („Dodaj podobny”) i `/purchases/:id/edit` — pola formularza, komunikaty błędów pod polami, podpowiedź „Gwarancja do …” liczona na bieżąco, przyciski „Zapisz” i „Anuluj”.

**Dane:** `savePurchase()` i `getPurchase()` z `client/src/api/purchases.js`. Data końca gwarancji = data zakupu + liczba miesięcy.

**Najtrudniejsze:** walidacja (nazwa, data nie z przyszłości, cena większa od 0 — także z przecinkiem, np. „1499,99”) i jeden komponent dla dodawania, edycji i kopiowania.

**Gotowe, gdy:**
- [x] nowy zakup po zapisaniu pojawia się na liście,
- [x] edycja otwiera formularz z wypełnionymi danymi, a zmiany widać po zapisaniu,
- [x] błędne pola są podświetlone z komunikatem i formularz się nie zapisuje,
- [x] „Anuluj” wraca bez zmian,
- [x] „Dodaj podobny” wypełnia formularz danymi zakupu z dzisiejszą datą i zapisuje nowy zakup, a stary zostaje bez zmian,
- [x] gdy zapis się nie uda (np. brak miejsca w przeglądarce), widać komunikat, a wpisane dane zostają w formularzu.

### 3. Szczegóły zakupu — @Pro100D

**Co robi użytkownik:** otwiera zakup z listy, sprawdza wszystkie dane i gwarancję, przechodzi do edycji, dodaje podobny zakup albo usuwa zakup.

**Widok:** strona `/purchases/:id` — nazwa ze znacznikiem gwarancji, dane (adres, kategoria, data zakupu, cena, sklep, koniec gwarancji), przyciski „Edytuj”, „Dodaj podobny” i „Usuń”. Usunięcie trzeba potwierdzić.

**Dane:** `getPurchase(id)` i `deletePurchase(id)` z `client/src/api/purchases.js`.

**Najtrudniejsze:** stany strony (ładowanie, zakup nie istnieje) i potwierdzenie usunięcia.

**Gotowe, gdy:**
- [x] kliknięcie zakupu na liście otwiera jego szczegóły,
- [x] „Usuń” pyta o potwierdzenie, a po usunięciu zakup znika z listy,
- [x] nieistniejący zakup pokazuje komunikat i link do listy.

### 4. Wybór adresu w nagłówku — @Pro100D

**Co robi użytkownik:** w nagłówku wybiera adres (albo „Wszystkie adresy”) — lista zakupów, gwarancje, statystyki i strona główna pokazują dane tylko dla tego adresu.

**Widok:** lista rozwijana „Adres” w nagłówku na każdej stronie; strona `/addresses` z listą adresów i liczbą zakupów.

**Dane:** `AddressContext` (`client/src/context/AddressContext.jsx`) — wybrany adres jest zapisany w localStorage; adresy z `client/src/api/addresses.js`.

**Najtrudniejsze:** jeden wybrany adres wspólny dla wszystkich stron i zapamiętany po odświeżeniu.

**Gotowe, gdy:**
- [x] po pierwszym uruchomieniu wybrany jest adres domyślny,
- [x] zmiana adresu od razu zmienia dane na wszystkich stronach,
- [x] wybór zostaje po odświeżeniu strony,
- [x] w formularzu nowego zakupu domyślnie ustawiony jest wybrany adres.

### 5. Gwarancje — @dsw58966

**Co robi użytkownik:** przy każdej rzeczy widzi, ile dni zostało do końca gwarancji; na stronie gwarancji sprawdza, które kończą się najszybciej, przedłuża gwarancję o podana liczbę miesięcy i oznacza rzecz jako "zgłoszona reklamacja".

**Widok:** kolorowy znacznik na liście i w szczegółach: zielony „jeszcze N dni”, żółty „kończy się za N dni” (30 dni lub mniej), czerwony „wygasła”, szary „brak gwarancji”. Strona `/warranties` z zakładkami: kończące się / aktywne / wygasłe / reklamacje (z liczbą rzeczy). Przy każdej rzeczy przycisk "Przedłuż" (mały formularz z liczbą miesięcy 1-60 i podglądem nowego terminu) oraz "Zgłoś reklamację" (dla gwarancji, które jeszcze trwają); 

**Dane:** pole `warrantyUntil` zakupu; `daysLeft()` i `warrantyStatus()` w `client/src/utils/warranty.js`. Przedłużenie zapisuje nową datę przez `savePurchase()`. Reklamacje są w osobnym kluczu localStorage (`client/src/api/claims.js`).

**Najtrudniejsze:** poprawne liczenie dni (lokalna data „dzisiaj”) i jeden wspólny komponent znacznika.

**Gotowe, gdy:**
- [X] każdy zakup ma znacznik z poprawną liczbą dni i kolorem,
- [X] zakładki dzielą rzeczy na kończące się, aktywne i wygasłe,
- [X] kończące się są posortowane od najbliższego terminu,
- [X] po zmianie gwarancji w edycji znacznik od razu się zmienia,
- [X] przedłużenie gwarancji zapisuje nowy termin, a błędna liczba miesięcy pokazuje komunikat i nic się nie zapisuje,
- [X] zgłoszona reklamacja jest w osobnej zakładce „Reklamacje” i zostaje po odświeżeniu strony.

### 6. Statystyki — @dsw58966

**Co robi użytkownik:** wybiera rok i sprawdza, ile wydał, ile rzeczy kupił, na jakie kategorie i w których miesiącach, oraz porównuje wydatki z poprzednim rokiem.

**Widok:** strona `/stats` — kafelki (wydatki w roku, zmiana względem poprzedniego roku w %, liczba zakupów w roku, aktywne gwarancje), wykres wydatków miesięcznych (12 słupków), wykres słupkowy wydatków według kategorii, wybór roku. Kliknięcie kategorii otwiera listę zakupów z filtrem, np. `/purchases?category=AGD`.

**Dane:** funkcje w `client/src/utils/stats.js` (m.in. `byMonth()`, `percentChange()`) liczone z `getPurchases()`.

**Najtrudniejsze:** wykres z samych `div` o szerokości w procentach i liczenie danych tylko dla wybranego adresu i roku.

**Gotowe, gdy:**
- [X] kafelki pokazują poprawną sumę i liczbę zakupów dla wybranego adresu i roku,
- [X] wykres pokazuje wydatki według kategorii,
- [X] zmiana adresu lub roku odświeża dane,
- [X] przy braku zakupów widać komunikat zamiast pustego wykresu,
- [X] wykres miesięczny pokazuje 12 słupków dla wybranego roku,
- [X] kafelek porównania pokazuje zmianę w % względem poprzedniego roku (albo „—”, gdy w poprzednim roku nie było zakupów),
- [X] kliknięcie kategorii otwiera listę zakupów z tą kategorią.

### 7. Strona główna — @dsw58966

**Co robi użytkownik:** po wejściu do aplikacji od razu widzi najważniejsze liczby i gwarancje, które niedługo się kończą.

**Widok:** strona `/` — 3 kafelki (wydatki w tym roku, zakupy w tym roku, aktywne gwarancje) i lista „Gwarancje kończące się w ciągu 30 dni” z linkami do zakupów.

**Dane:** te same funkcje co w statystykach (`client/src/utils/stats.js`).

**Najtrudniejsze:** czytelne podsumowanie na jednym ekranie.

**Gotowe, gdy:**
- [X] kafelki pokazują poprawne liczby dla wybranego adresu,
- [X] lista pokazuje tylko gwarancje kończące się w ciągu 30 dni,
- [X] kliknięcie rzeczy otwiera jej szczegóły.

## Architektura

### Ekrany

- `/` — strona główna.
- `/purchases` — lista zakupów z filtrami.
- `/purchases/new`, `/purchases/:id/edit` — formularz.
- `/purchases/:id` — szczegóły zakupu.
- `/warranties` — gwarancje.
- `/stats` — statystyki.
- `/addresses` — adresy.

### Dane (localStorage)

| Klucz | Zawartość |
|---|---|
| `homevault-purchases` | lista zakupów: `id`, `addressId`, `name`, `category`, `purchaseDate`, `price`, `store`, `warrantyUntil` |
| `homevault-addresses` | lista adresów: `id`, `name`, `city`, `isDefault` |
| `homevault-claims` | zgłoszone reklamacje: `{ id zakupu: data zgłoszenia }` |

Strony korzystają tylko z funkcji w `client/src/api/` — gdyby kiedyś powstał serwer, wystarczy zmienić środek tych funkcji.
Żeby wrócić do danych przykładowych, wystarczy wyczyścić localStorage (narzędzia deweloperskie → Application → Local Storage).

### Struktura repozytorium

```
client/
  src/api/          zapis i odczyt danych (localStorage)
  src/components/   wspólne komponenty (nagłówek, znacznik gwarancji, kafelek)
  src/context/      wybrany adres
  src/data/         dane przykładowe
  src/pages/        ekrany aplikacji (po jednym pliku na ekran)
  src/utils/        daty, ceny, gwarancje, statystyki, plik CSV
```

## Uruchomienie

Wymagany Node.js 20 lub nowszy.

```bash
cd client
npm install
npm run dev
```

Aplikacja działa pod adresem http://localhost:5173.

## Test użyteczności

Scenariusz: „Dodaj paragon za pralkę kupioną dziś za 1500 zł z 2-letnią gwarancją i sprawdź, które gwarancje kończą się najszybciej.”

## Wdrożenie

Plan: `npm run build` w folderze `client` i publikacja folderu `client/dist` na hostingu statycznym (np. Netlify lub Vercel).

# Kalendarz lekcji — wdrożenie backendu (Google Apps Script)

Nowa strona `kalendarz.html` potrzebuje nowego backendu (`Code.gs`). **Najpierw
zaktualizuj backend, dopiero potem wgraj stronę.** Nowy backend obsługuje też
starą stronę (`busyWeek` i `book`), więc w międzyczasie nic się nie zepsuje.

## 1. Podmień kod

1. Wejdź na <https://script.google.com> i otwórz projekt, który stoi za obecnym
   adresem `APPS_SCRIPT_URL` (ten sam, który jest w `kalendarz.html`).
2. **Zrób kopię starego kodu** (np. wklej go do pliku `stary-Code.gs.txt`).
3. Zastąp całą zawartość `Code.gs` plikiem `apps-script/Code.gs`.

## 2. Włącz Google Calendar API

W edytorze po lewej: **Usługi → + → Google Calendar API → Dodaj**
(identyfikator musi zostać `Calendar`).

Albo: **Ustawienia projektu → zaznacz „Pokaż plik manifestu appsscript.json”**
i wklej zawartość `apps-script/appsscript.json`.

## 3. Ustaw hasło panelu nauczyciela

**Ustawienia projektu (⚙) → Właściwości skryptu → Dodaj właściwość**

| Właściwość       | Wartość               |
|------------------|-----------------------|
| `ADMIN_PASSWORD` | Twoje hasło do panelu |

Hasła nie wpisuj do kodu.

### 3a. (opcjonalnie) Płatności kartą, BLIK i Google Pay — Stripe

Przelew na konto działa od razu, bez tego kroku. Żeby uczniowie (albo rodzice)
mogli płacić kartą, BLIK-iem i Google Pay, potrzebne jest konto u operatora
płatności. Kalendarz współpracuje ze **Stripe**. **Firma nie jest potrzebna:**
Stripe przyjmuje osoby prywatne i wypłaca pieniądze na konto osobiste.

1. **Załóż konto** na <https://dashboard.stripe.com/register> (kraj: Polska).
   Jako rodzaj działalności wybierz **osobę fizyczną / jednoosobową działalność**
   (nie spółkę). Branża: edukacja / korepetycje, strona: `https://t-olimpians.com`.
   Stripe poprosi o dane osobowe i dokument tożsamości — to robisz tylko Ty.
2. **Konto do wypłat:** `PL36 1090 1623 0000 0001 5199 7290`. Musi być na Twoje
   imię i nazwisko — Stripe porównuje je z danymi konta.
3. **Settings → Public details:** nazwa widoczna dla płacących `T-Olimpians`,
   opis na wyciągu karty (statement descriptor) np. `T-OLIMPIANS`, mail kontaktowy.
4. **Settings → Payment methods:** włącz **Cards**, **BLIK** i **Google Pay**
   (Apple Pay też warto, Przelewy24 — jeśli chcesz).
5. **Settings → Customer emails:** włącz „Successful payments”, żeby płacący
   dostał mailem potwierdzenie płatności.
6. **Najpierw test.** Przełącz panel Stripe na **Test mode**, w **Developers → API
   keys** skopiuj **Secret key** (`sk_test_…`) i dodaj go w Apps Script:
   **Ustawienia projektu → Właściwości skryptu → Dodaj**:

   | Właściwość          | Wartość     |
   |---------------------|-------------|
   | `STRIPE_SECRET_KEY` | `sk_test_…` |

   Uruchom funkcję **`setup`**. Ustawia ona sprawdzanie płatności co 10 minut
   i wypisuje w logu stan konta Stripe. Potem wdróż nową wersję (krok 6).
   Zapłać za dowolną lekcję kartą testową `4242 4242 4242 4242` (dowolna
   przyszła data i CVC) albo BLIK-iem z dowolnym 6-cyfrowym kodem. Lekcja
   powinna dostać ✓, a Ty — maila „💳 Opłacona lekcja”.
7. **Na żywo.** Gdy Stripe zatwierdzi konto, zmień wartość `STRIPE_SECRET_KEY` na
   `sk_live_…` i uruchom funkcję **`stripeStatus`**. Log pokaże, czy przyjmowanie
   płatności, wypłaty i BLIK są włączone.

Klucza nie wpisuj do kodu i nikomu go nie wysyłaj. Stripe może przy weryfikacji
poprosić, żeby na stronie były zasady zwrotów i odwołań lekcji oraz kontakt.

**Jak płyną pieniądze:** płacący → Stripe → Twoje konto. Wypłaty są automatyczne
i zbiorcze: pierwsza zwykle po ok. 7 dniach, potem co kilka dni roboczych.
Prowizje Stripe (listopad 2026): BLIK 1,6% + 1 zł, karty z EOG 1,5% + 1 zł
(premium 1,9% + 1 zł), Google Pay jak karta. Bez opłat miesięcznych, wypłaty
bez opłat. Z lekcji za 150 zł zostaje 146,75 zł (karta) albo 146,60 zł (BLIK).

**Tytuły:** przelew ma tytuł „Lekcja Jan Kowalski 24.10.2026 17:00”, a kod QR
ten sam, skrócony do 32 znaków. Odbiorca: `MAIN_PAY_RECIPIENT` z `CONFIG` (imię
i nazwisko właściciela konta). Płatność przez Stripe ma ten sam opis w panelu
Stripe (Płatności) i metadane `uczen` oraz `termin`. Wypłata ze Stripe to jeden
przelew za kilka lekcji. Które lekcje się na nią składają, widać w panelu Stripe
(Wypłaty → szczegóły wypłaty).

**Co kalendarz robi sam:**
- Lekcja oznacza się jako opłacona zaraz po powrocie ze Stripe. Gdy ktoś zamknie
  kartę wcześniej, dzieje się to w ciągu kilkunastu minut.
- Drugi „Zapłać” za tę samą lekcję (np. rodzic i uczeń) otwiera tę samą stronę
  płatności, więc nie da się zapłacić dwa razy.
- Odwołanie lekcji zamyka jej otwartą płatność. Jeśli lekcja była już opłacona
  albo ktoś zapłacił za odwołaną, dostajesz mail „⚠️ Płatność do rozliczenia”.
  Zwrot robisz w panelu Stripe (Płatności → Zwróć).
- „Cofnij” przy opłaconej lekcji to Twoja decyzja — Stripe jej nie nadpisze.

**Bez firmy (działalność nierejestrowana):** w 2026 r. limit przychodu to
10 813,50 zł na kwartał (225% płacy minimalnej). Liczą się wszystkie lekcje, nie
tylko te opłacone przez Stripe. Po przekroczeniu masz 7 dni na rejestrację
w CEIDG. Zasady rozliczenia: <https://www.podatki.gov.pl> (Działalność
nierejestrowana), w razie wątpliwości zapytaj księgowego.

### 3b. (opcjonalnie) Bot Discord — przypomnienia na kanałach uczniów

Bot jest w osobnym folderze `Documents\t-olimpians-discord-bot` (pełna instrukcja
w jego `README.md`). Po stronie kalendarza:

1. Wybierz funkcję **`discordKey`** → **▶ Uruchom**. Tworzy ona właściwość skryptu
   `DISCORD_BOT_KEY` i wypisuje w logu klucz oraz adres backendu do pliku `.env` bota.
2. W panelu nauczyciela (`…/kalendarz-app/panel.html`) kliknij ucznia →
   **Dane ucznia** → „Nick na Discordzie”. Działa też dla uczniów bez emaila.

Dopóki nie ma `DISCORD_BOT_KEY`, kalendarz nie zapisuje zmian dla bota.

## 4. Sprawdź ustawienia na górze `Code.gs` (`CONFIG`)

- `MAIN_TEACHER`: główny nauczyciel, czyli Ty. Jego kalendarza nie da się usunąć
  ani ukryć. Kolejnych nauczycieli dodajesz w panelu admina, nie w kodzie.
- `MAIN_CALENDAR_ID`: `'primary'`, czyli główny kalendarz konta, tak jak w starym
  skrypcie. Nie trzeba zmieniać.
- `NOTIFY_EMAILS`: maile o zmianach idą na `t.olympians.poland@gmail.com`,
  tak jak dotąd. Możesz dopisać kolejne adresy.
- `DAY_START` / `DAY_END`: domyślne godziny rezerwacji każdego nauczyciela
  (codziennie 10:00–22:00), dopóki nie ustawi własnych w panelu (patrz niżej: „Godziny dostępności”).
- `DURATIONS`: podpowiadane długości spotkań. Obok nich jest pole na dowolną liczbę
  minut, od `DURATION_MIN` (5) do `DURATION_MAX` (480).
- `GROUP_MAX_PEOPLE` / `GROUP_MAX_BY_STUDENT`: najwięcej osób w spotkaniu grupowym,
  gdy zakładasz je Ty (12) albo uczeń (6, razem z nim).
- `INTRO_DURATIONS` / `INTRO_MAX_MIN`: długości darmowego pierwszego spotkania
  (15, 20, 30 min) i najdłuższe, jakie uczeń zarezerwuje sam (30 min).
- `PUBLIC_NAMES`: jak uczniowie widzą cudze lekcje. Masz do wyboru `'short'`
  („Jan K.”), `'full'` (pełne imię i nazwisko) albo `'hidden'` (tylko „Zajęte”).
  Ty w panelu zawsze widzisz wszystko.
- `APP_URL`: adres strony, używany w linkach w mailach.
- `MAIN_PAY_ACCOUNT` / `MAIN_PAY_RECIPIENT`: numer konta do przelewów i nazwa odbiorcy,
  którą płacący widzi w swoim banku. Przy koncie osobistym to imię i nazwisko
  właściciela konta (`'Kacper Ziemecki'`), bo banki coraz częściej porównują
  nazwę odbiorcy z numerem konta.

## 5. Uruchom `setup` (także po każdej aktualizacji, która prosi o nowe uprawnienia)

Na górze edytora wybierz funkcję **`setup`** → **▶ Uruchom** → zezwól na
dostęp (Kalendarz, Gmail, wyzwalacze). Funkcja ustawia codzienne zadanie
o 3:00, które dopisuje kolejne tygodnie lekcji „do odwołania”, i **przenosi
stare rezerwacje** („Konsultacja indywidualna – … (T-Olimpians)”) do nowego
systemu. Stare rezerwacje dostają imię, email, kolor i dają się przesuwać.
W logu zobaczysz, ile ich przeniosło i na jaki adres będą szły
powiadomienia. Migrację możesz też uruchomić osobno funkcją
`migrateOldBookings`; drugie uruchomienie niczego nie zdubluje.

## 6. Wdróż nową wersję (ten sam adres!)

**Wdróż → Zarządzaj wdrożeniami → ✏️ (edytuj) przy obecnej aplikacji
internetowej → Wersja: „Nowa wersja” → Wdróż.**

Nie klikaj „Nowe wdrożenie”, bo zmieni się adres URL i trzeba by go
podmienić w `kalendarz.html`.

## 7. Wgraj stronę

Wgraj na serwer z folderu `kalendarz-app/`:

- `kalendarz.html`,
- `panel.html` (panel nauczyciela: uczniowie, płatności, godziny),
- `admin.html` (panel admina: nauczyciele i ich kalendarze),
- `sw.js`, `powiadomienia.js`, `powiadomienia-ui.js` i `manifest.webmanifest`
  (aplikacja na telefon i powiadomienia),
- cały folder `icons/`.

Folderu `apps-script/` nie trzeba wgrywać (nie ma w nim haseł, ale na stronie
jest niepotrzebny).

## Jak z tego korzystać

- **Panel nauczyciela:** osobna strona `…/kalendarz-app/panel.html` (link
  „Panel nauczyciela” w stopce kalendarza, przycisk **Panel** po zalogowaniu albo
  stary adres `…/kalendarz.html?kacperos`). Logujesz się tym samym hasłem; logowanie
  działa od razu też w kalendarzu. W kalendarzu widzisz pełne dane uczniów i możesz
  dodawać lekcje dowolnym osobom (także poza godzinami). Możesz przeciągać lekcje,
  zmieniać ich termin (**⇄ Zamień termin**) i odwoływać je bez czyjejkolwiek zgody.
- **Uczniowie (panel):** każdy uczeń ma kwotę za lekcję, długość lekcji, nick na
  Discordzie, email, telefon oraz telefony do taty i do mamy — wszystko poza imieniem
  jest opcjonalne. Ucznia dodajesz paskiem na dole panelu, a zmieniasz lub usuwasz
  w oknie ucznia → **Dane ucznia**. Kwota dotyczy lekcji o podanej długości: lekcja
  krótsza albo dłuższa w kalendarzu kosztuje proporcjonalnie (100 zł / 60 min →
  45 min = 75 zł); bez długości każda lekcja kosztuje tyle samo. Uczeń, który sam
  zarezerwuje lekcję, pojawia się w panelu automatycznie. Przy dodawaniu lekcji
  w kalendarzu wybierz ucznia z podpowiedzi — kontakt i długość lekcji uzupełnią się same.
- **Dowolna długość:** przy rezerwacji i zmianie terminu wybierasz podpowiedź (20, 45,
  60 min) albo wpisujesz własną liczbę minut. Uczniowie mogą to samo, w godzinach
  dostępności i w dziennym limicie. Wpisz uczniom długość lekcji w **Dane ucznia** —
  bez niej każda lekcja, także dwugodzinna, kosztuje tyle samo.
- **Spotkania grupowe:** w oknie rezerwacji wybierz **Grupowe** i dodaj uczestników
  (Ty z podpowiedzi albo nowych, email opcjonalny; uczeń podaje imiona i emaile
  pozostałych osób). To jedno wydarzenie w kalendarzu, ale każdy płaci za siebie: na jego
  koncie w panelu pojawia się osobna pozycja. „Cena od osoby” jest opcjonalna — puste
  pole oznacza zwykłą stawkę każdego ucznia, a 0 spotkanie bezpłatne. Skład, nazwę i cenę
  zmienisz po kliknięciu spotkania → **☰ Uczestnicy**. Termin zmieniasz Ty albo uczeń,
  który założył grupę; pozostali mogą się wypisać. Pełne dane uczestników widzisz tylko Ty.
- **Darmowe pierwsze spotkanie:** rodzaj **Darmowe** kosztuje 0 zł i nie dolicza się do
  salda. Uczeń zarezerwuje je raz i tylko wtedy, gdy na jego adres email nie ma jeszcze
  żadnych spotkań (odwołane się nie liczą). Ty możesz je dodać każdemu.
- **Rozliczenia (dawny Rejestr Lekcji):** saldo ucznia liczy się samo z kalendarza —
  na początku każdej lekcji dochodzi jej kwota. **−** zapisuje wpłatę: zaznaczasz
  dokładnie te terminy, za które uczeń zapłacił (także przyszłe, z góry), i ewentualnie
  kwotę bez wskazania lekcji (zaliczka, rabat). **+** dopisuje kwotę spoza kalendarza.
  Każdy wpis widać w historii ucznia i można go usunąć. Rozliczenia liczą się od dnia
  wdrożenia (Ustawienia → „Rozliczenia liczone od”); uczeń może mieć własną datę.
  Opłacona lekcja, którą ktoś odwoła, zostaje uczniowi jako nadpłata. Dane starej
  aplikacji Rejestr Lekcji (z przeglądarki, w której jej używałeś) przeniesiesz
  z banera w panelu — każdy uczeń dostaje wpis „Zaległe z Rejestru Lekcji”.
- **Kolory w kalendarzu:** niebieska — będzie, nieopłacona; zielona — będzie,
  opłacona; czerwona — odbyła się, nieopłacona; przygaszona zielono-morska — odbyła
  się, opłacona (albo sprzed początku rozliczeń). Ty widzisz tak wszystkie lekcje,
  uczeń — tylko swoje; inni widzą lekcje jak dotąd.
- **Godziny dostępności:** w panelu → Ustawienia → „Godziny i limity lekcji” → **🕒 Zmień**. Każdy dzień tygodnia
  ma własne przedziały (np. pon 17:00–20:00, wt 10:00–12:00 i 16:00–20:00),
  a dzień można całkiem wyłączyć. Uczniowie mogą rezerwować tylko w tych
  godzinach i pilnuje tego także backend. Istniejące lekcje i serie zostają bez
  zmian, a Ty w panelu dalej dodajesz lekcje o dowolnej porze.
- **Limit lekcji na dzień:** w tym samym oknie każdy dzień ma pole „Limit lekcji
  na dzień” (np. pn: 1 h, sb: 5 h). Liczą się wszystkie lekcje tego dnia. Uczeń
  nie zarezerwuje lekcji ani nie przeniesie jej na dzień, który przekroczyłby
  limit. W serii takie dni można pominąć jak zajęte. W kalendarzu pełny dzień
  jest oznaczony, a nagłówek pokazuje, ile zostało. Ty w panelu możesz
  świadomie przekroczyć limit („Tak, dodaj mimo to”).
- **Tryb ekranu (TV / duży monitor):** otwórz `…/kalendarz.html?tv`. Cały
  tydzień mieści się na jednym ekranie, w panelu jest zegar, a kalendarz sam się
  odświeża.
- **Uczniowie** po pierwszej rezerwacji są zalogowani na tym urządzeniu. Na
  innych urządzeniach logują się linkiem „Moje lekcje” z maila. Mogą zmieniać
  termin swoich lekcji (**⇄ Zamień termin**) i je odwoływać. Zamiany lekcji
  między uczniami nie ma.
- **Maile do Ciebie** przychodzą przy nowej lekcji lub serii, zmianie terminu,
  odwołaniu i płatności kartą (oraz „Płatność do rozliczenia”, gdy ktoś zapłacił
  za odwołaną albo już opłaconą lekcję).
- **Aplikacja na telefon:** na Androidzie przycisk „Zainstaluj” (baner nad
  kalendarzem albo „Moje lekcje”). Na iPhonie i iPadzie: Safari → Udostępnij →
  „Do ekranu początkowego”. Zainstalowana aplikacja na iPhonie ma osobną pamięć,
  więc uczeń loguje się w niej **kodem z maila** („Moje lekcje” → „Wyślij mi kod”).
- **Powiadomienia na telefon** działają w zainstalowanej aplikacji, gdy ktoś jest
  w niej zalogowany (uczeń kodem z maila, Ty hasłem do panelu). Aplikacja pokazuje
  kartę z przykładem i przyciskami „Włącz” i „Nie teraz” (wtedy zapyta znowu za
  tydzień). Po „Włącz” telefon raz zapyta systemowo o zgodę. W zwykłej karcie
  przeglądarki powiadomień nie ma, a wylogowanie z aplikacji je wyłącza.
  - **Uczeń** dostaje: nową lekcję, zmianę terminu, odwołanie i zmianę nauczyciela,
    gdy zrobił to ktoś inny (np. Ty).
  - **Nauczyciel** dostaje: nowe rezerwacje, zmiany, odwołania i płatności kartą.
    Dotyczy to też zmian, które robisz sam w panelu na innym urządzeniu (telefon,
    z którego robisz zmianę, nie dostaje powiadomienia o niej; wyłączysz to
    w `NOTIFY_ON_ADMIN_ACTIONS`).
  - **Wyłączniki:** uczeń ma je w „Moje lekcje”, nauczyciel w panelu → Ustawienia →
    „Powiadomienia na telefonie”. Każdy telefon ma własne ustawienia.
  - **Przypomnienia dla nauczyciela** (30 min przed lekcją i plan dnia o 8:00) są
    wyłączone, bo wymagają zgody Google na wyzwalacze. Żeby je włączyć: ustaw
    w `CONFIG` `REMINDERS: true`, uruchom `setup` i zatwierdź zgodę, a w pliku
    `powiadomienia-ui.js` dodaj do listy `NAUCZYCIEL` przełączniki `n30` i `nrano`.
    Jeśli okno zgody się nie otwiera, dodaj wyzwalacz ręcznie: Reguły → Dodaj
    wyzwalacz → `remindTick`, Licznik w minutach, Co 1 minutę.
  - Na Androidzie powiadomienie ma ikonę i obrazek z godziną lekcji oraz guziki.
    iPhone pokazuje tylko tekst i ikonę aplikacji; potrzebny jest iOS 16.4.
- **Ceny i płatności:** w panelu → uczeń → **Dane ucznia** wpisujesz kwotę
  za lekcję. Każdy, kto kliknie lekcję w kalendarzu (przeszłą
  albo przyszłą), widzi **💳 Zapłać za lekcję**: numer konta i tytuł
  przelewu („Lekcja uczeń data godzina”) z przyciskami „Kopiuj”. Kwotę, kod QR do
  aplikacji banku, a gdy Stripe jest włączony, także kartę, BLIK i Google Pay widzi
  tylko uczeń z tej lekcji (po zalogowaniu w „Moje lekcje”) i jej nauczyciel. Inni
  nauczyciele i goście kwot nie widzą. Uczeń bez emaila w panelu nie może się
  zalogować, więc kwotę podaj mu sam.
  Płatność przez Stripe oznacza lekcję sama. Gdy dojdzie zwykły przelew, kliknij
  lekcję → **✓ Oznacz jako opłaconą** (albo w panelu: **−** przy uczniu). Opłacone
  lekcje mają zielony znaczek ✓ i kolor opłaconej, a panel pokazuje saldo ucznia.
  Inni widzą w tytule skrócone imię („Jan K.”), uczeń i Ty — pełne.
- **Synchronizacja:** źródłem prawdy jest Twój Kalendarz Google. Jeśli
  przesuniesz albo usuniesz lekcję bezpośrednio w Google Calendar, strona pokaże
  to w ciągu ~20 s. Twoje prywatne wydarzenia uczniowie widzą tylko jako
  „Zajęte”, bez tytułu.

## Nauczyciele i panel admina

Panel admina to strona `…/kalendarz-app/admin.html` (przycisk **Admin** w panelu
nauczyciela). Logujesz się tym samym hasłem `ADMIN_PASSWORD`.

- **Dodaj nauczyciela:** imię i nazwisko, email, krótki opis dla uczniów i miejsce,
  do którego trafiają płatności. Skrypt sam zakłada mu osobny Kalendarz Google na
  Twoim koncie i wysyła mailem link do ustawienia hasła. Link działa raz, przez
  7 dni. Nowy wygenerujesz przyciskiem „Nowy link do hasła”.
- **Hasła:** przycisk „Hasła” w panelu admina pokazuje hasła wszystkich nauczycieli.
  Nauczyciel ustawia hasło sam, a strona uprzedza go, że administrator je widzi.
  Hasła ustawionego przed tą zmianą nie da się odczytać: wyślij nowy link.
- **Godziny:** do nowego nauczyciela można się zapisywać od razu, codziennie od 10:00
  do 22:00. Inne godziny ustawia on albo Ty w jego panelu.
- **Uczeń** wybiera nauczyciela nad kalendarzem albo w oknie „Umów lekcję”.
  W „Moje lekcje” widzi spotkania u wszystkich nauczycieli razem. Wybór pojawia
  się dopiero wtedy, gdy jest co najmniej dwóch nauczycieli.
- **Link do kalendarza jednego nauczyciela:** `…/kalendarz.html?nauczyciel=<id>`.
- **Nauczyciel** widzi i zmienia tylko swoich uczniów, godziny i rozliczenia. Ty
  otworzysz każdy panel: lista nauczycieli jest w pasku na górze.
- **Przenieś lekcję:** naciśnij lekcję na liście „Najbliższe lekcje”. W planie dnia
  naciśnij wolne miejsce w kolumnie nauczyciela albo przeciągnij tam lekcję. Możesz
  przenieść jedną lekcję, ją i następne z serii albo wszystkie lekcje ucznia (wtedy
  zmienia się tylko nauczyciel). Lekcje, których nowy termin jest zajęty, zostają bez
  zmian. Uczeń trafia do nowego nauczyciela ze swoimi danymi i stawką, chyba że ma tam
  już własną. Opłacone lekcje zostają opłacone, a dawna nadpłata lub zaległość
  zostaje w panelu poprzedniego nauczyciela. Uczeń i nauczyciele dostają maila.
- **Płatności:** na Twoje konto (przelew, karta, BLIK), na konto nauczyciela (tylko
  przelew) albo bez płatności na stronie. Zwroty z karty robisz Ty w Stripe.
- **Ukryj** zatrzymuje nowe zapisy, a umówione lekcje zostają. **Usuń** działa, gdy
  nauczyciel nie ma zaplanowanych lekcji. Dane i Kalendarz Google zostają, więc
  możesz go przywrócić.
- **Usuń na stałe** (przy nauczycielu na liście „Usunięci”) kasuje jego Kalendarz
  Google z historią lekcji, uczniów, rozliczenia i hasło. Tego nie da się cofnąć.

Dane nauczyciela są we właściwościach skryptu `tch_<id>` i `T~<id>~…`. Nie zmieniaj
ich ręcznie. Twoje dane mają te same nazwy co wcześniej.

## Warto wiedzieć

- Uczniowie, którzy w starej wersji kliknęli „Dodaj lekcję do kalendarza”,
  mają u siebie osobną kopię wydarzenia, która nie zmieni się sama. O każdej
  zmianie dostaną maila. Nowe rezerwacje trafiają do nich jako zaproszenie
  z Twojego kalendarza, więc przesunięcia widzą automatycznie.
- Darmowe konto Gmail może wysłać przez Apps Script około 100 maili dziennie.
  Rezerwacja i zmiana terminu zużywają po 2 (dla Ciebie i dla ucznia), a w grupie
  po jednym dla każdego uczestnika z adresem email i jednym dla Ciebie.

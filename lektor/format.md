# Lektor AI — format skryptu lekcji

Wersja formatu: **`lektor/1`** · pierwsza strona: `c++_logika/typy-zmiennych.html` (przyciski „▶ Lekcja z AI” w Mapie lekcji).

Skrypt lekcji to plik JSON z listą **kroków**: co mówi lektor (w interfejsie: „Nauczyciel AI”), w którym momencie, co w tym czasie jest podświetlone na stronie i co dzieje się w symulacji. Odtwarzacz `lektor/lektor.js` wczytuje skrypt w przeglądarce i wykonuje go krok po kroku. Lektor mówi nagranym głosem z ElevenLabs (głos „Niemek”, model Eleven v4; nagrania w długich blokach przygotowuje `lektor/nagraj.js` — 9.3); zdanie bez nagrania mówi synteza mowy przeglądarki (Web Speech API, głos polski). Zasady dla nowych stron z lektorem: [14](#14-zalecenia-dla-nowych-stron-z-lektorem). Uczeń może go w każdej chwili zatrzymać, cofnąć o 10 sekund albo przeskoczyć 10 sekund do przodu — podświetlenia i symulacje cofają się i przeskakują razem z mową.

> Ten dokument jest specyfikacją: opisuje format dla autorów skryptów i zachowanie, które musi zapewnić odtwarzacz. Odtwarzacz i skrypty powstają na jego podstawie.

## Spis treści

1. [Jak to działa](#1-jak-to-działa)
2. [Pliki i podłączenie do strony](#2-pliki-i-podłączenie-do-strony)
3. [Kroki](#3-kroki)
4. [Mowa](#4-mowa)
5. [Podświetlanie strony](#5-podświetlanie-strony)
6. [Symulacje](#6-symulacje)
7. [Pytania i pauzy na myślenie](#7-pytania-i-pauzy-na-myślenie)
8. [Czas, pauza i przewijanie o 10 s](#8-czas-pauza-i-przewijanie-o-10-s)
9. [Odtwarzacz](#9-odtwarzacz)
10. [Jak pisać dla początkujących](#10-jak-pisać-dla-początkujących)
11. [Przykład: lekcja 01](#11-przykład-lekcja-01)
12. [Ściąga](#12-ściąga)
13. [Uwagi do implementacji](#13-uwagi-do-implementacji)
14. [Zalecenia dla nowych stron z lektorem](#14-zalecenia-dla-nowych-stron-z-lektorem)

## 1. Jak to działa

```
przycisk „▶ Lekcja z AI” w Mapie lekcji
   │
   ▼
lektor.js ──► manifest strony ──► plik lekcji: sceny + kroki
   │
   ▼
oś czasu:  zdanie │ akcja │ zdanie │ cisza │ akcja │ zdanie │ stop │ …
   │
   ├── mowa ──────────► blok nagrania (ElevenLabs v4, wiele zdań ciągiem) albo synteza mowy (pl-PL) + napisy
   ├── podświetlanie ─► warstwa nad stroną: ramki, markery, dymki
   └── symulacje ─────► panel sceny: kod, ekran, pamięć, obliczenia…
```

Format opiera się na trzech zasadach:

1. **Kolejność zamiast sekund.** Skrypt nie podaje znaczników czasu, tylko kolejność: to zdanie, potem to podświetlenie, potem pauza. Czas wynika z długości zdań, więc skrypt działa z każdym głosem i przy każdej prędkości.
2. **Zdanie to najmniejsza jednostka osi czasu.** Synteza czyta każde zdanie osobno; nagranie mówi wiele zdań jednym ciągiem (blok, 9.3), a odtwarzacz zna granice zdań w bloku. Przeskok o 10 s zaczyna mowę zawsze od początku zdania; wznowienie po pauzie — przy nagraniu od miejsca pauzy, przy syntezie od początku zdania.
3. **Stan strony wynika z miejsca w lekcji.** Każdą akcję da się wykonać natychmiast i bez losowości. Po przeskoku odtwarzacz czyści swoje zmiany i w ułamku sekundy odgrywa wszystkie akcje od początku lekcji do nowego miejsca — dlatego cofnięcie o 10 s cofa też podświetlenia i symulacje.

Lektor nie rozmawia z uczniem: wszystko, co mówi, jest zapisane w skrypcie (skrypty pisze AI z wyprzedzeniem). Format nie ma rozgałęzień — lekcja zawsze idzie tą samą ścieżką, a pytania tylko na chwilę ją zatrzymują.

## 2. Pliki i podłączenie do strony

```
lektor/
├── format.md                  ← ten dokument
├── lektor.js                  ← odtwarzacz, wspólny dla wszystkich stron
├── lektor.css
├── nagraj.js                  ← nagrywa lekcje w blokach głosem z ElevenLabs (9.3)
├── nagrania/
│   ├── glos.json              ← głos, model (Eleven v4) i ustawienia nagrań
│   └── typy-zmiennych/
│       ├── cout.json          ← spis nagrań lekcji: bloki, granice zdań, początki słów, teksty pytań
│       └── cout/<klucz>.mp3   ← bloki lekcji (po kilkadziesiąt zdań) i teksty pytań
└── skrypty/
    ├── typy-zmiennych.json    ← manifest strony c++_logika/typy-zmiennych.html
    └── typy-zmiennych/
        ├── cout.json          ← lekcja do sekcji #cout
        ├── zmienna.json
        └── …                  ← po jednym pliku na sekcję
```

Strona lekcji dostaje tylko dwie linijki — treść, ćwiczenia i filmy OKI zostają bez zmian:

```html
<link rel="stylesheet" href="../lektor/lektor.css">
<script src="../lektor/lektor.js" data-skrypt="../lektor/skrypty/typy-zmiennych.json" defer></script>
```

Odtwarzacz wczytuje manifest i przy każdej pozycji Mapy lekcji (`a.spis-pozycja[href="#<sekcja>"]`), dla której manifest ma lekcję, dodaje przycisk **▶ Lekcja z AI** — obok linku, nie w jego środku (przycisk wewnątrz linku to błąd HTML). Plik lekcji pobiera dopiero po kliknięciu. Pliki są pobierane przez `fetch`, więc stronę trzeba otwierać przez serwer (Netlify albo lokalny), a nie jako `file://`.

### Manifest strony

```jsonc
{
  "format": "lektor/1",                        // obowiązkowe: wersja formatu
  "strona": "c++_logika/typy-zmiennych.html",  // informacyjnie
  "tytul": "Typy zmiennych w C++",
  "nauczyciel": "Nauczyciel AI",               // podpis na pasku odtwarzacza (domyślnie właśnie taki)
  "glos": {
    "jezyk": "pl-PL",                          // domyślnie pl-PL
    "preferowane": ["Zofia", "Marek", "Google polski", "Paulina", "Zosia"],
                                               // fragmenty nazw głosów, od najlepszego
    "tempo": 1.0,                              // bazowa prędkość syntezy 0.5–2 (domyślnie 1)
    "wysokosc": 1.0,                           // wysokość głosu syntezy 0–2 (domyślnie 1)
    "nagrania": "../nagrania/typy-zmiennych/"  // opcjonalnie: folder nagrań (9.3), względem manifestu
  },
  "wymowa": { "PI": "pi" },                    // dopiski do słownika wymowy (4.3)
  "lekcje": [
    {
      "id": "cout",                            // unikalne w manifeście, zwykle = id sekcji
      "sekcja": "cout",                        // id elementu <section> na stronie (bez #)
      "tytul": "Pierwszy program i cout",
      "plik": "typy-zmiennych/cout.json",      // względem pliku manifestu
      "czas": "≈ 6 min"                        // opcjonalnie: podpis na przycisku
    }
  ]
}
```

Zamiast `plik` wpis lekcji może zawierać `sceny` i `kroki` bezpośrednio — wygodne przy krótkich lekcjach i testach. Gotowy manifest strony typy-zmiennych jest w [rozdziale 11](#11-przykład-lekcja-01).

### Plik lekcji

```jsonc
{
  "format": "lektor/1",
  "id": "cout",          // to samo id co w manifeście
  "wymowa": { },         // opcjonalnie: dopiski do słownika tylko dla tej lekcji
  "sceny": { },          // opcjonalnie: symulacje (rozdział 6)
  "kroki": [ ]           // obowiązkowe: oś czasu lekcji (rozdział 3)
}
```

### Zasady zapisu

- Zwykły JSON, który przyjmuje `JSON.parse` — bez komentarzy i bez przecinka po ostatnim elemencie. Bloki `jsonc` w tym dokumencie mają komentarze tylko dla objaśnienia; bloki `json` są gotowe do skopiowania.
- Komentarz w pliku: klucz `"//"` w dowolnym obiekcie. Krok `{"//": "tu zaczyna się część o średnikach"}` odtwarzacz pomija.
- Klucze zawsze bez polskich znaków (`podswietl`, `wartosc`); teksty normalnie, z polskimi znakami. Kodowanie UTF-8.
- Numeracja: linie kodu, wiersze i kolumny tabel, quizy, odpowiedzi i `ktory` liczą się **od 1** (jak u człowieka); tylko indeksy znaków w elemencie `napis` liczą się **od 0** (jak w C++).

## 3. Kroki

`kroki` to tablica wykonywana od góry do dołu. Każdy krok to albo **tekst** — lektor go mówi (skrót od `{"mow": "…"}`), albo **obiekt z jednym kluczem głównym**, który mówi, co to za krok, plus ewentualne opcje.

| Klucz główny | Przykład | Co robi | Czas na osi |
|---|---|---|---|
| (tekst), `mow` | `"Cześć!"` | lektor mówi | długość zdań |
| `czekaj` | `{"czekaj": 1.5}` | cisza | tyle sekund |
| `rozdzial` | `{"rozdzial": "Nowa linia"}` | zaczyna rozdział | 0 |
| `podswietl` | `{"podswietl": {"kod": "pierwszy.cpp", "linie": "5"}}` | podświetla fragment strony | 0 |
| `odznacz` | `{"odznacz": "wszystko"}` | usuwa podświetlenia | 0 |
| `przewin` | `{"przewin": {"naglowek": "Znaki specjalne"}}` | przewija stronę | 0 |
| `odkryj`, `zakryj` | `{"odkryj": {"quiz": 2}}` | otwiera / zamyka odpowiedź | 0 |
| `scena` | `{"scena": "program"}` | pokazuje panel symulacji (`null` chowa) | 0 |
| `sym` | `{"sym": {"ekran": {"wypisz": "Czesc!"}}}` | zmienia stan symulacji | 0 |
| `zatrzymaj` | `{"zatrzymaj": "Pomyśl, co wypisze program."}` | czeka na „Dalej” | 0, zegar stoi |
| `pytanie` | `{"pytanie": "…", "odpowiedzi": ["…", "…"], "dobra": 1}` | pytanie z wyborem | 0, zegar stoi |

Kroki z czasem 0 wykonują się natychmiast, jeden po drugim, więc kilka takich kroków pod rząd dzieje się w tej samej chwili — przed następnym zdaniem. Krok z nieznanym kluczem albo z dwoma kluczami głównymi to błąd: tryb sprawdzania go zgłasza, a w trakcie lekcji odtwarzacz go pomija. Nazwy opcji nigdy nie powtarzają nazw kluczy głównych, więc klucz główny zawsze da się rozpoznać.

## 4. Mowa

### 4.1 Krok `mow`

```json
{"mow": "Średnik kończy polecenie. Bez niego program się nie skompiluje.", "tempo": 0.9}
```

- `mow` — tekst albo tablica z akcjami w środku zdania ([4.5](#45-akcje-w-środku-zdania)). Zwykły tekst w `kroki` to to samo co `{"mow": tekst}`.
- `tempo` (opcjonalnie) — mnożnik prędkości tylko dla tego kroku, np. `0.85` dla ważnej definicji. Działa tylko na syntezę: blok nagrania gra jednym tempem (8.4), więc na stronach z nagraniami `tempo` nie ma sensu (14).

Odtwarzacz dzieli tekst na **zdania** — jednostki osi czasu. Synteza mówi każde zdanie osobną wypowiedzią; nagranie mówi je jednym ciągiem w bloku (9.3), a podział na zdania służy przeskokom, napisom i akcjom:

- zdanie kończy się na `.`, `!`, `?` albo `…` (także `?!` i `...`), jeśli dalej jest spacja lub koniec tekstu, oraz na znaku nowej linii;
- kropka bez spacji (`3.5`) i wszystko wewnątrz znaczników z 4.2 zdania nie dzieli;
- po skrótach `np.`, `m.in.`, `itd.`, `itp.`, `tzn.`, `tj.`, `tzw.`, `ok.`, `wg.` zdanie się nie kończy — ale lepiej ich nie używać, bo syntezatory czytają je różnie;
- zdanie dłuższe niż ok. 180 znaków odtwarzacz tnie dodatkowo przy przecinku, średniku albo myślniku (Chrome urywa długie wypowiedzi) — więc pisz krótko. W nagraniu cięcie nic nie zmienia (blok mówi dalej), ale przeskok trafi wtedy w środek zdania.

### 4.2 Znaczniki w tekście

- `` `cout` `` — na napisach `cout` czcionką kodu; lektor czyta to według słownika wymowy („si aut”).
- `[[7 / 2|siedem przez dwa]]` — na napisach „7 / 2”, lektor mówi „siedem przez dwa”. Część po `|` trafia do mowy (i do nagrania) dosłownie, bez słownika.
- `` [[`a || b`|a lub b]] `` — znaczniki można łączyć: napis czcionką kodu, mowa własnymi słowami. Separatorem jest **ostatni** `|` w znaczniku, a jego koniec to pierwsze `]]` poza `` ` ``, więc `||` czy `t[t[0]]` w kodzie niczego nie psują.
- `**ważne**` — pogrubienie na napisach; lektor czyta normalnie.

Znaku `` ` `` nie da się pokazać dosłownie (w kodzie lekcji C++ i tak się nie pojawia).

**Uwaga na JSON.** Cudzysłów w tekście zapisujesz jako `\"`, a backslash jako `\\`. Kod `"\n"` na napisach wymaga więc w pliku zapisu `` `\"\\n\"` ``:

```json
{"mow": "Na końcu napisu dopisz `\"\\n\"` — to przejście do nowej linii."}
```

Na napisach: Na końcu napisu dopisz `"\n"` — to przejście do nowej linii. Lektor mówi: „Na końcu napisu dopisz bekslesz en — to przejście do nowej linii.” Samo `\n` w JSON-ie (jeden backslash) to prawdziwy znak nowej linii — w mowie kończy zdanie.

### 4.3 Słownik wymowy

Syntezator czyta angielskie słowa kodu po polsku („cout” jako „kout”), więc odtwarzacz przed mówieniem podmienia je według słownika. Słownik zmienia tylko to, co słychać — napisy zostają takie, jak w skrypcie. Tak samo powstają nagrania: ElevenLabs dostaje tekst już po słowniku (9.3), więc po zmianie wpisu trzeba nagrać zdania, w których on występuje.

Słownik składa się z wpisów domyślnych odtwarzacza, potem `wymowa` z manifestu, potem `wymowa` z lekcji — późniejszy wpis wygrywa. Żeby wyłączyć wpis domyślny, przypisz słowo samo sobie: `"main": "main"`.

Zasady dopasowania:

- wielkość liter ma znaczenie (`Cout` nie zamieni się w „si aut” — i dobrze, bo to błąd z lekcji);
- jeśli klucz zaczyna się literą, cyfrą lub `_`, tuż przed nim nie może stać litera, cyfra ani `_` — i tak samo na końcu (`size` nie zmieni niczego w środku `sizeof`, a `<<` działa także w `cout<<x`);
- dłuższe klucze mają pierwszeństwo (`#include` przed `include`), każde miejsce zmienia się najwyżej raz, a zamiana jest otoczona spacjami, więc sąsiednie wpisy się nie sklejają (`std::cout` → „es te de dwa dwukropki si aut”);
- część „czytaj” ze znacznika `[[…|…]]` nie przechodzi przez słownik.

Wpisy domyślne (wspólne dla lekcji C++):

```
cout → si aut                 cin → si in             endl → end el
std → es te de                iostream → aj o strim   #include → hasz inklud
include → inklud              namespace → nejmspejs   using → juzing
main → mejn                   return → ritern         double → dabl
char → czar                   bool → bul              true → tru
false → fols                  const → konst           else → els
while → łajl                  size → sajz             getline → get lajn
setprecision → set presiżyn   fixed → fikst           boolalpha → bul alfa
static_cast → statik kast     unsigned → ansajnd      short → szort
void → wojd                   C++ → ce plus plus      << → strzałki
>> → strzałki                 \n → bekslesz en        :: → dwa dwukropki
== → jest równe               != → jest różne od      <= → jest mniejsze lub równe
>= → jest większe lub równe   && → i                  || → lub
++ → plus plus                += → plus równa się     -= → minus równa się
```

Słów, które syntezator czyta dobrze (`int`, `string`, `long long`, `auto`, `if`, `for`), w słowniku nie ma. Wpisy dobiera się na słuch — tryb sprawdzania ([9.2](#92-tryb-sprawdzania)) pokazuje każde zdanie dokładnie tak, jak trafi do mowy, i pozwala go odsłuchać.

Liczby całkowite syntezator czyta dobrze („2147483647” → „dwa miliardy sto czterdzieści siedem milionów…”). Ułamki z kropką i działania zapisuj w mowie słowami albo przez znacznik: `[[3.5|trzy i pół]]`, `` [[`7 / 2`|siedem przez dwa]] `` — inaczej syntezator może przeczytać „7 / 2” jak datę.

### 4.4 Cisza i rozdziały

```json
{"czekaj": 3, "napis": "Pomyśl przez chwilę…"}
```

`czekaj` — liczba sekund ciszy (przy prędkości 1×; przy 1,5× odpowiednio krócej). `napis` (opcjonalnie) — tekst na pasku napisów w czasie ciszy.

Przy nagraniach `czekaj` zatrzymuje blok w naturalnej przerwie między zdaniami, więc cisza jest czysta, ale każde `czekaj` przerywa płynną mowę. Stawiaj je tylko wtedy, gdy uczeń ma na coś popatrzeć (animacja sceny, wynik na ekranie), na 0,5–1,5 s — przerwy między zdaniami są już w nagraniu (14).

```json
{"rozdzial": "Nowa linia i endl"}
```

`rozdzial` — tytuł rozdziału. Pokazuje się na pasku odtwarzacza, a na pasku postępu zostaje znacznik, którym uczeń może przeskoczyć do początku rozdziału. Dobry rozdział trwa 1–2 minuty.

### 4.5 Akcje w środku zdania

Zwykle akcje stawia się między zdaniami. Gdy zdanie jest dłuższe, a podświetlenie ma się zmienić w jego połowie, `mow` może być tablicą: teksty są czytane jako jedna całość (sklejane dokładnie tak, jak zapisane — pilnuj spacji), a obiekty to akcje wykonywane w chwili, gdy lektor dojdzie do tego miejsca.

```json
{"mow": [
  "Na samej górze są ",
  {"podswietl": {"kod": "pierwszy.cpp", "linie": "1-2"}},
  "dwie linijki formułki, a niżej ",
  {"podswietl": {"kod": "pierwszy.cpp", "linie": "4-7"}},
  "najważniejsza część: funkcja `main`."
]}
```

- W środku zdania wolno użyć tylko akcji z czasem 0: `podswietl`, `odznacz`, `przewin`, `odkryj`, `zakryj`, `scena`, `sym`.
- Akcja wykonuje się w chwili, gdy lektor dochodzi do jej miejsca w zdaniu — nigdy nie czeka na koniec zdania. Przy nagraniach odtwarzacz zna początek każdego słowa (czasy z ElevenLabs), więc akcja rusza razem ze swoim słowem (ok. 0,05 s przed nim). Przy syntezie odtwarzacz prowadzi „zegar zdania” w tempie zmierzonym dla danego głosu (13); głosy, które wysyłają wiarygodne zdarzenia o kolejnych słowach, dodatkowo go poprawiają. Przy głosach bez takich zdarzeń (np. „Google polski” w Chrome) akcja trafia zwykle w ok. 0,2 s od słowa.
- Akcja zapisana tuż po kropce i spacji należy już do następnego zdania i wykona się na jego początku.

## 5. Podświetlanie strony

### 5.1 Cele

Cel mówi, który fragment strony wskazać. Domyślnie szuka się go **w sekcji lekcji** (`<section id="cout">`).

| Cel | Przykład | Wskazuje |
|---|---|---|
| `css` albo sam tekst | `".anatomy-grid"`, `{"css": ".part-card", "ktory": 3}` | element według selektora CSS |
| `kod` | `{"kod": "pierwszy.cpp"}` | blok kodu o tym tytule |
| `kod` + `linie` | `{"kod": "pierwszy.cpp", "linie": "4-7"}` | wybrane linie: `"5"`, `"1-2"`, `"1,3-4"` |
| `kod` + `fragment` | `{"kod": "pierwszy.cpp", "fragment": "cout"}` | tekst w kodzie (z `linie` — tylko w tych liniach) |
| `wyjscie` | `{"wyjscie": "tekst_czy_liczba.cpp", "linie": "2"}` | ramka „Wyjście” pod tym blokiem kodu (też z `linie`, `fragment`) |
| `wejscie` | `{"wejscie": "podwojenie.cpp"}` | ramka „Wejście” pod tym blokiem kodu |
| `tekst` | `{"tekst": "Każde polecenie kończy się średnikiem"}` | dokładnie ten fragment tekstu |
| `akapit` | `{"akapit": "Każde polecenie kończy się"}` | cały akapit (`p`, `li`, komórka tabeli…) z tym tekstem |
| `naglowek` | `{"naglowek": "Znaki specjalne"}` | nagłówek h2 lub h3 |
| `ramka` | `{"ramka": "Wielkie litery"}` | ramka z tytułem (`.ramka`) |
| `karta` | `{"karta": "return 0;"}` | karta z tytułem (`.part-card`, `.krok-plan-karta`, `.tip-card`) |
| `tabela` | `{"tabela": "Piszesz w cudzysłowie", "wiersz": 2}` | tabela po tekście pierwszego nagłówka albo po numerze (`{"tabela": 1}`); `wiersz` i `kolumna` zawężają do wiersza, kolumny lub komórki |
| `quiz` | `{"quiz": 2, "czesc": "kod"}` | n-te pytanie „Sprawdź się w głowie”; `czesc`: `pytanie`, `kod` albo `odpowiedz` |
| `cwiczenia` | `{"cwiczenia": true}`, `{"cwiczenia": "tz-witaj"}` | blok ćwiczeń sekcji albo karta jednego zadania |

Wspólne dodatki do każdego celu:

- `ktory` — które z kolei dopasowanie (od 1), np. drugie `cout` w kodzie: `{"kod": "zmiana.cpp", "fragment": "cout", "ktory": 2}`. Przy `fragment` wybiera wystąpienie fragmentu, a bez niego — element;
- `w` — szukaj tylko wewnątrz innego celu: `{"tekst": "średnik", "w": {"ramka": "Gdy program"}}`;
- `zakres` — gdzie szukać: domyślnie sekcja lekcji; `"strona"` — cała strona (np. `{"css": "#filmy", "zakres": "strona"}` dla filmów OKI); `"#zmienna"` — inna sekcja.

Jak działa dopasowanie:

- Tytuły (`kod`, `wyjscie`, `wejscie`, `ramka`, `karta`, `naglowek`, `tabela`): najpierw tytuł dokładnie równy podanemu, potem tytuł, który się nim zaczyna — `"zle.cpp"` znajdzie „zle.cpp — Wrong answer”.
- Teksty (`tekst`, `akapit`, `fragment`): wielkość liter ma znaczenie, różnice w spacjach i przejściach do nowej linii nie, a fragment może przechodzić przez znaczniki (`<code>`, `<strong>`). Cudzysłowy „ ”, myślniki — i wielokropki … muszą się zgadzać ze stroną — najlepiej kopiuj je ze strony.
- Linie kodu liczą się od 1, puste też.
- Gdy pasuje kilka miejsc, a nie ma `ktory`, brane jest pierwsze, a tryb sprawdzania ostrzega. Przykład: w sekcji `#bool` dwie tabele zaczynają się od nagłówka „Zapis” — druga to `{"tabela": "Zapis", "ktory": 2}`.
- Gdy cel nie istnieje, lekcja idzie dalej bez podświetlenia (ostrzeżenie w konsoli, błąd w trybie sprawdzania).

### 5.2 `podswietl`

```jsonc
{
  "podswietl": {"kod": "pierwszy.cpp", "linie": "5"},
  "styl": "marker",            // ramka | marker | podkreslenie
  "kolor": "niebieski",        // niebieski | zielony | fioletowy | pomaranczowy | czerwony
  "dymek": "tu jest ekran",    // opcjonalny krótki podpis przy celu (do ~60 znaków)
  "dodaj": false,              // false — zastępuje poprzednie podświetlenia; true — dokłada
  "nazwa": "main",             // opcjonalnie: nazwa do późniejszego usunięcia
  "bezPrzewijania": false,     // true — nie przewijaj; domyślnie przewija, gdy cel nie jest dobrze widoczny
  "skupienie": false           // przyciemnij resztę strony
}
```

- Domyślny `styl`: linie i fragmenty tekstu — `marker` (tło jak zakreślacz), całe elementy — `ramka` (obwódka z poświatą). `podkreslenie` pasuje do pojedynczych słów.
- Kolory umownie: niebieski — „patrz tutaj” (domyślny), zielony — dobry wynik, czerwony — błąd, pomarańczowy — uwaga, pułapka, fioletowy — druga rzecz obok niebieskiej.
- Bez `dodaj` każde podświetlenie zastępuje poprzednie — lektor wskazuje jedną rzecz naraz. Z `"dodaj": true` można zestawić kilka, np. zmienną w kodzie na niebiesko i jej wartość w wyjściu na fioletowo.
- Podświetlenie trwa, dopóki nie zastąpi go następne, nie usunie go `odznacz` albo nie skończy się lekcja.
- W `dymek` działają `` `kod` `` i `**pogrubienie**`.
- Dymek nie zasłania tekstu: przy linii lub fragmencie kodu stoi za końcem tekstu tej linii (gdy jest tam miejsce), przy innych celach — nad nimi, a gdy tam nie widać — pod nimi. Na wąskim ekranie dymek przy kodzie zwykle ląduje nad linią, więc zakrywa linię wyżej — dlatego dymki powinny być krótkie (2–3 słowa).

```json
{"odznacz": "wszystko"}
```

`odznacz`: `"wszystko"` albo nazwa podświetlenia (`"main"`).

### 5.3 `przewin`

```json
{"przewin": {"naglowek": "Nowa linia"}, "gdzie": "gora"}
```

Przewija stronę bez podświetlania; `gdzie`: `srodek` (domyślnie) albo `gora`. `podswietl` przewija sam, więc `przewin` przydaje się, gdy chcesz pokazać większy kawałek strony, zanim zaczniesz o nim mówić.

### 5.4 `odkryj` i `zakryj`

```json
{"odkryj": {"quiz": 2}}
```

Otwiera (`zakryj` — zamyka) rozwijany element `<details>` w celu — w praktyce odpowiedź w „Sprawdź się w głowie”. Po zamknięciu lekcji odtwarzacz zamyka to, co sam otworzył.

## 6. Symulacje

### 6.1 Sceny

Symulacja to **scena** — to, co nauczyciel pokazuje, gdy mówi. Na szerokim ekranie (od 1000 px) scena stoi na stałe przy prawej krawędzi, na całą wysokość nad paskiem odtwarzacza, a strona zwęża się obok niej, więc nic nie wisi nad tekstem. Na węższym ekranie scena wysuwa się nad paskiem (do ok. 42% wysokości) tylko na czas pokazu. Scena składa się z **elementów**: kodu ze strzałką wykonania, ekranu programu, pamięci ze zmiennymi, kropek do grupowania, lampek `bool`, schematu blokowego z pionkiem, kółka z zawijaniem modulo i innych. Naraz widać jedną scenę.

Uczeń najlepiej uczy się, gdy **widzi** to, o czym słyszy, więc każdy rozdział lekcji powinien mieć scenę, a zmiany w niej (`sym`) powinny padać w trakcie zdań, przy słowach, których dotyczą (akcje w środku zdania, [4.5](#45-akcje-w-środku-zdania)) — także w „Sprawdź się” (animacja odpowiedzi po odsłonięciu) i w podsumowaniu (notatki `zapamietaj` pojawiające się zdanie po zdaniu).

```json
{
  "sceny": {
    "program": {
      "tytul": "Co robi komputer",
      "uklad": "poziomo",
      "elementy": [
        {"id": "kod", "typ": "kod", "z": "pierwszy.cpp"},
        {"id": "ekran", "typ": "konsola"}
      ]
    }
  }
}
```

- `tytul` — nagłówek panelu.
- `uklad` — `pionowo` (domyślnie, elementy jeden pod drugim) albo `poziomo` (obok siebie, gdy scena wysuwa się nad paskiem na średnim ekranie; w scenie przy prawej krawędzi i na telefonie i tak pionowo).
- `elementy` — każdy ma `id` (unikalne w scenie: litery, cyfry, `-`, `_`), `typ` i opcjonalnie `tytul` (podpis nad elementem; każdy typ ma domyślny) oraz `ukryty` (`true` — element pojawi się dopiero po operacji `pokaz`).

Kroki sterujące sceną:

| Krok | Co robi |
|---|---|
| `{"scena": "program"}` | pokazuje scenę w jej bieżącym stanie (za pierwszym razem — w stanie z definicji) |
| `{"scena": "program", "odNowa": true}` | najpierw przywraca scenie stan z definicji |
| `{"scena": null}` | chowa scenę (jej stan zostaje); na szerokim ekranie w jej miejscu pojawia się plan lekcji z rozdziałami |
| `{"sym": {"ekran": {"wypisz": "Czesc!"}}}` | operacje na elementach bieżącej sceny |
| `{"sym": {"ekran": {"wyczysc": true}}, "w": "inna"}` | operacje na scenie `inna`, np. żeby ją przygotować, zanim się pokaże |

**Bieżąca scena** to ta, którą ostatnio pokazał krok `scena` — także jeśli potem panel schowano.

`sym` to obiekt: klucze to `id` elementów, wartości to obiekty operacji. Operacje wykonują się w kolejności zapisu; jeśli kolejność między elementami ma znaczenie, użyj dwóch kroków `sym`.

```json
{"sym": {"kod": {"linia": 2}, "wej": {"wczytaj": "liczba", "do": "pam.n"}}}
```

Każda operacja ustawia **trwały stan**, który odtwarzacz odtworzy po przeskoku. Wyjątek to operacje oznaczone niżej jako *chwilowe* (mignięcie, potrząśnięcie) — widać je tylko przy zwykłym odtwarzaniu. Animacje są krótkie (do ok. 0,8 s, pisanie na ekranie do ok. 1,5 s) i nie zatrzymują lektora — jeśli lektor ma poczekać na animację, dodaj `czekaj`.

Operacje wspólne dla wszystkich elementów: `"pokaz": true`, `"ukryj": true`, `"mrugnij": true` (chwilowe).

### 6.2 Elementy

#### `kod` — kod ze strzałką wykonania

| Pole definicji | Znaczenie |
|---|---|
| `z` | tytuł bloku kodu na stronie — kod zostanie z niego skopiowany |
| `kod` | albo własny kod; linie rozdzielone `\n` |

| Operacja | Przykład | Działanie |
|---|---|---|
| `linia` | `{"linia": 5}` | strzałka ▶ przy linii 5 (od 1); `null` — bez strzałki |
| `zaznacz` | `{"zaznacz": "2-3"}`, `{"zaznacz": {"fragment": "cout", "ktory": 2}}` | zaznacza linie albo fragment; `null` — nic |
| `ustaw` | `{"ustaw": {"z": "z_nowa_linia.cpp"}}`, `{"ustaw": "int x = 5;"}` | nowy kod; strzałka i zaznaczenie znikają |

Domyślny tytuł: tytuł bloku ze strony albo „Kod”. Kod jest kolorowany tak jak na stronie.

#### `konsola` — ekran programu

| Pole definicji | Znaczenie |
|---|---|
| `tekst` | początkowa zawartość (domyślnie pusta) |
| `wiersze` | ile wierszy widać (domyślnie 6; starsze uciekają w górę) |
| `spacje` | `true` — spacje widać jako `·`, a końce wierszy jako `↵` |

| Operacja | Przykład | Działanie |
|---|---|---|
| `wypisz` | `{"wypisz": "Ala\n"}` | dopisuje to, co wypisał program |
| `wypisz` + `z` | `{"wypisz": "Ala", "z": "kod"}`, `{"wypisz": "14", "z": "pam.wiek"}` | jak wyżej, ale tekst najpierw **przelatuje** na ekran: z linii kodu ze strzałką (albo zaznaczonego fragmentu) elementu `kod`, z pudełka zmiennej `wiek` elementu `pam` albo z innego elementu tej sceny (np. wyniku w `wyrazenie`) — tak widać, skąd `cout` bierze to, co wypisuje |
| `wpisz` | `{"wpisz": "21\n"}` | dopisuje to, co wpisał użytkownik (innym kolorem) |
| `wyczysc` | `{"wyczysc": true}` | czyści ekran |
| `ustaw` | `{"ustaw": "Wynik: 5"}` | zastępuje całą zawartość |

Domyślny tytuł: „Ekran”. Uwaga na dwa różne `\n`: w `wypisz` JSON-owe `"\n"` to znak nowej linii (to, co program naprawdę wypisuje), a w mowie, żeby **pokazać** znaki `\n`, piszesz `\\n`.

#### `wejscie` — dane wejściowe z kursorem

| Pole definicji | Znaczenie |
|---|---|
| `tekst` | dane, np. `"3 8\n"`; spacje widać jako `␣`, końce wierszy jako `↵` |

| Operacja | Przykład | Działanie |
|---|---|---|
| `wczytaj` | `{"wczytaj": "liczba", "do": "pam.n"}` | czyta kolejny kawałek danych jak `cin >>`; z `do` wkłada wynik do zmiennej `n` elementu `pam` tej samej sceny (wartość „przelatuje” do pudełka) |
| `wczytaj` + `separator` | `{"wczytaj": "linia", "separator": ",", "do": "pam.s"}` | jak `getline(cin, s, ',')`: czyta do podanego znaku zamiast do końca wiersza; ten znak zostaje zjedzony, ale nie trafia do zmiennej (tylko z `linia`, jeden znak) |
| `ustaw` | `{"ustaw": "7 2\n"}` | nowe dane, kursor na początek |
| `pozycja` | `{"pozycja": 0}` | przestawia kursor (0 — początek) |

Rodzaje `wczytaj`:

- `liczba` (`int`, `long long`) — opcjonalny znak `-` lub `+` i cyfry; z `3.7` wczyta `3`, a `.7` zostanie;
- `ulamek` (`double`) — cyfry z kropką i ewentualnym wykładnikiem (`2.5`, `-0.75`, `1e9`);
- `znak` (`char`) — jeden znak;
- `slowo` (`string`) — znaki do najbliższej spacji albo końca wiersza;
- `linia` (`getline`) — wszystko do końca wiersza; `↵` zostaje zjedzony, ale nie trafia do zmiennej; z `separator` — wszystko do tego znaku (a gdy go nie ma — do końca danych, jak w C++);
- liczba, np. `3` — dokładnie tyle znaków.

Wszystkie rodzaje poza `linia` i liczbą najpierw pomijają spacje, tabulatory i końce wierszy — jak `cin >>`. Gdy wczytanie się nie uda: przy końcu danych zmienna zostaje bez zmian, a przy niepasującym znaku (litera zamiast liczby) kursor staje na tym znaku, a zmienna dostaje 0 — tak zachowuje się GCC. W obu przypadkach element pokazuje „błąd wczytania” i każde kolejne `wczytaj` też się nie uda, aż do `ustaw`. Wartość wkładana przez `do`: dla `liczba` i `ulamek` — liczba (powyżej 2⁵³ tekst, żeby nie zgubić cyfr), dla pozostałych — tekst. Domyślny tytuł: „Wejście”.

#### `pamiec` — zmienne jako pudełka

| Pole definicji | Znaczenie |
|---|---|
| `zmienne` | początkowe zmienne, np. `[{"nazwa": "a", "typ": "int", "wartosc": 5}]` (domyślnie brak) |
| `kody` | `true` — pudełka typu `char` pokazują też kod znaku (`'A'` i 65) |

Zmienna ma pola `nazwa`, `typ` (wyświetlany tak, jak zapisany), `wartosc` i opcjonalnie `"const": true` (kłódka). Jak wyświetla się wartość:

| `typ` | `wartosc` w JSON-ie | Widać |
|---|---|---|
| `string` | `"Ala"` | "Ala" |
| `char` | `"A"` albo `65` | 'A' (z `kody` także 65) |
| `bool` | `true` | true |
| inne (`int`, `double`, `long long`…) | `5`, `3.5`, `"3.0"`, `"9223372036854775807"` | dokładnie tak |
| dowolny | `null` (albo brak) | ? — śmieci, zmienna bez nadanej wartości |

Liczby większe niż 9007199254740991 (2⁵³ − 1) zapisuj jako tekst — JSON w przeglądarce zgubiłby ostatnie cyfry. Tekstem zapiszesz też wartość, która ma wyglądać inaczej niż zwykła liczba, np. `"3.0"`.

| Operacja | Przykład | Działanie |
|---|---|---|
| `nowa` | `{"nowa": {"nazwa": "n", "typ": "int"}}` albo lista | tworzy pudełko; bez `wartosc` — `?` |
| `ustaw` | `{"ustaw": {"punkty": 25}}` | nowe wartości; stara „wylatuje”, pudełko błyska |
| `usun` | `{"usun": "a"}`, `{"usun": ["a", "b"]}` | usuwa pudełka |
| `zaznacz` | `{"zaznacz": "a"}`, `{"zaznacz": ["a", "b"]}`, `{"zaznacz": null}` | wyróżnia pudełka |
| `blad` | `{"blad": "PI"}` | *chwilowe*: pudełko trzęsie się na czerwono (np. próba zmiany stałej) |
| `kopiuj` | `{"kopiuj": {"z": "a", "do": "b"}}` | `b = a`: wartość przelatuje z pudełka `a` do pudełka `b` (a w `a` zostaje) |

Nowa wartość (`ustaw`, `kopiuj`, `wczytaj` … `do`) wpada do pudełka od góry. Domyślny tytuł: „Pamięć”.

#### `wyrazenie` — liczenie krok po kroku

| Pole definicji | Znaczenie |
|---|---|
| `tekst` | wyrażenie, np. `"2 + 3 * 4"` |

Element pokazuje bieżącą postać wyrażenia dużą czcionką kodu, a nad nią poprzednie, wyszarzone — jak obliczenia na tablicy.

| Operacja | Przykład | Działanie |
|---|---|---|
| `zaznacz` | `{"zaznacz": "3 * 4"}`, `{"zaznacz": {"tekst": "2", "ktory": 2}}` | wyróżnia fragment bieżącej postaci; `null` — nic |
| `zamien` | `{"zamien": {"co": "3 * 4", "na": "12", "opis": "najpierw mnożenie"}}` | wyróżnia `co`, a potem dopisuje pod spodem nową postać z `na` w tym miejscu; `opis` — dopisek obok, `ktory` — które wystąpienie |
| `ustaw` | `{"ustaw": "7 / 2"}` | nowe wyrażenie, historia znika |

Domyślny tytuł: „Obliczenia”.

#### `tabela` — mała tabela w panelu

| Pole definicji | Znaczenie |
|---|---|
| `naglowki` | lista nagłówków kolumn |
| `wiersze` | lista wierszy (każdy to lista komórek; działa `` `kod` ``) |

| Operacja | Przykład | Działanie |
|---|---|---|
| `zaznacz` | `{"zaznacz": {"wiersz": 2}}`, `{"zaznacz": {"komorka": [2, 3]}}`, `{"zaznacz": null}` | wyróżnia wiersz, kolumnę (`kolumna`) albo komórkę — od 1, bez nagłówka |
| `ustaw` | `{"ustaw": {"komorka": [2, 3], "wartosc": "false"}}` | wpisuje wartość do komórki |
| `dodaj` | `{"dodaj": ["true", "false", "false"]}` | dopisuje wiersz na końcu |

#### `napis` — tekst jako pudełka ze znakami

| Pole definicji | Znaczenie |
|---|---|
| `tekst` | napis, np. `"bajtek"`; spacje widać jako `␣`, znak nowej linii jako `↵`, tabulator jako `⇥` |
| `indeksy` | numery pod znakami (domyślnie `true`) |

| Operacja | Przykład | Działanie |
|---|---|---|
| `zaznacz` | `{"zaznacz": 0}`, `{"zaznacz": "1-3"}`, `{"zaznacz": [0, 5]}`, `{"zaznacz": null}` | wyróżnia znaki — **indeksy od 0**, jak w C++ |
| `ustaw` | `{"ustaw": "bajtek"}` | nowy tekst |
| `dopisz` | `{"dopisz": "!"}` | dopisuje na końcu (jak `s += "!"`); nowe znaki wskakują po kolei |

Domyślny tytuł: „string”.

#### `zakres` — zakres typu jako licznik, który się przekręca

| Pole definicji | Znaczenie |
|---|---|
| `dla` | `char`, `short`, `int`, `unsigned int`, `long long` albo `unsigned long long` |
| `min`, `max` | zamiast `dla`: własny zakres |
| `wartosc` | wartość początkowa (domyślnie 0) |

Element to pasek od najmniejszej do największej wartości typu ze znacznikiem bieżącej wartości i jej dokładnym zapisem.

| Operacja | Przykład | Działanie |
|---|---|---|
| `ustaw` | `{"ustaw": "2147483647"}` | nowa wartość |
| `dodaj` | `{"dodaj": 1}` | dodaje (liczba ujemna — odejmuje) |
| `pomnoz` | `{"pomnoz": 100000}` | mnoży |

Element liczy dokładnie (BigInt). Gdy wynik wychodzi poza zakres, „przekręca się” na drugi koniec — jak licznik kilometrów z lekcji — a element pokazuje „przepełnienie!” (przy odtwarzaniu znacznik wyjeżdża z jednej strony paska i wjeżdża z drugiej). Pokazuje to, co uczeń zobaczy na ekranie: dla `int` 2147483647 + 1 daje −2147483648, a 100000 · 100000 daje 1410065408. Wartości spoza 2⁵³ zapisuj tekstem. Domyślny tytuł: nazwa typu.

#### `notatka` — karta z tekstem

| Pole definicji | Znaczenie |
|---|---|
| `tekst` | treść; działa `` `kod` `` i `**pogrubienie**` |
| `rodzaj` | `info` (domyślnie), `zapamietaj` (zielona), `uwaga` (pomarańczowa), `blad` (czerwona, czcionką kodu — np. komunikat kompilatora) |

| Operacja | Przykład |
|---|---|
| `ustaw` | `{"ustaw": "error: assignment of read-only variable 'PI'"}` |
| `rodzaj` | `{"rodzaj": "blad"}` |

#### `kropki` — rzeczy do policzenia i pogrupowania

Dzielenie całkowite i resztę najłatwiej zobaczyć na cukierkach: `17 / 5` to liczba pełnych grup po 5, a `17 % 5` to to, co zostaje.

| Pole definicji | Znaczenie |
|---|---|
| `ile` | ile rzeczy (0–60) |
| `ikona` | znak albo emoji jednej rzeczy (domyślnie `●`), np. `"🍬"`, `"🥚"`, `"🧒"` |
| `grupa` | od razu pogrupuj po tyle (domyślnie bez grup) |
| `wzor` | `false` — bez dopisku `17 / 5 = 3` i `17 % 5 = 2` pod grupami |

| Operacja | Przykład | Działanie |
|---|---|---|
| `grupuj` | `{"grupuj": 5}`, `{"grupuj": 0}` | rzeczy płyną do pudełek po 5 (pełne grupy z numerami, niepełna — „reszta”); `0` — bez grup |
| `ustaw` | `{"ustaw": 20}` | nowa liczba rzeczy (grupowanie zostaje) |
| `zaznacz` | `{"zaznacz": "grupy"}`, `{"zaznacz": "reszta"}`, `{"zaznacz": null}` | wyróżnia pełne grupy albo resztę |

#### `licznik` — kółka cyfr jak w liczniku kilometrów

| Pole definicji | Znaczenie |
|---|---|
| `cyfry` | ile cyfr (1–8, domyślnie 3) |
| `wartosc` | wartość początkowa |

| Operacja | Przykład | Działanie |
|---|---|---|
| `dodaj` | `{"dodaj": 1}` | kółka toczą się do nowej wartości; po `999` przychodzi `000` z napisem „przekręcił się” |
| `ustaw` | `{"ustaw": 997}` | nowa wartość (też z toczeniem) |

Dobry obraz przepełnienia, zanim pojawią się prawdziwe zakresy typów (`zakres`, `bity`).

#### `bity` — liczba jako zera i jedynki

| Pole definicji | Znaczenie |
|---|---|
| `bity` | ile bitów (1–32; powyżej 8 — rzędami po 8) |
| `wartosc` | wartość początkowa |
| `znak` | `true` — pierwszy bit ma wagę ujemną, jak w `int` i `char` (zakres np. −128…127) |
| `wagi` | wagi bitów nad nimi (128, 64, …, 1); domyślnie tylko do 8 bitów |

| Operacja | Przykład | Działanie |
|---|---|---|
| `ustaw` | `{"ustaw": 65}` | nowa wartość; zmienione bity obracają się |
| `dodaj` | `{"dodaj": 1}` | dodaje; poza zakresem liczba przekręca się na drugi koniec (127 + 1 → −128 przy `znak`) |
| `zaznacz` | `{"zaznacz": "1"}`, `{"zaznacz": "5-8"}`, `{"zaznacz": null}` | wyróżnia bity — pozycje **od lewej, od 1** |

#### `lampki` — wartości `bool` jako lampki

| Pole definicji | Znaczenie |
|---|---|
| `lampy` | lista `{"podpis": "5 > 3", "wartosc": true}`; bez `wartosc` — lampka przerywana („jeszcze nie wiadomo”) |

| Operacja | Przykład | Działanie |
|---|---|---|
| `ustaw` | `{"ustaw": {"5 > 3": true}}`, `{"ustaw": false}` | zapala (`true`, z dopiskiem `(1)`) albo gasi (`false`, `(0)`) lampkę o tym podpisie; sama wartość — ostatnią lampkę |
| `dodaj` | `{"dodaj": {"podpis": "2 == 3"}}` albo lista | dopisuje lampki na końcu |
| `wyczysc` | `{"wyczysc": true}` | usuwa wszystkie lampki |

#### `prosta` — oś liczbowa z punktami

| Pole definicji | Znaczenie |
|---|---|
| `od`, `do` | zakres osi |
| `krok` | co ile kreska z liczbą (domyślnie 1; najwyżej 40 kresek) |
| `punkty` | lista `{"nazwa": "7 / 2", "wartosc": 3.5, "kolor": "pomaranczowy"}` |

| Operacja | Przykład | Działanie |
|---|---|---|
| `punkt` | `{"punkt": {"nazwa": "7 / 2", "wartosc": 3}}` | dodaje punkt albo **przesuwa** istniejący płynnie na nowe miejsce (np. 3.5 → 3, gdy ułamek odpada); podpis „nazwa = wartość” |
| `usun` | `{"usun": "7 / 2"}` | usuwa punkt |
| `zaznacz` | `{"zaznacz": {"od": 65, "do": 90}}`, `{"zaznacz": null}` | podświetla odcinek osi |

#### `przemiana` — zamiana wartości z typu na typ

| Pole definicji | Znaczenie |
|---|---|
| `z`, `na` | `{"typ": "double", "wartosc": "3.99"}` i `{"typ": "int", "wartosc": "3"}` — wartości zapisane tekstem, dokładnie tak, jak mają wyglądać |
| `rzut` | podpis nad strzałką, np. `"(int)"`, `"to_string"` |
| `rodzaj` | jak animować (domyślnie odgadnięty z typów): `obetnij` (ułamek odpada: `double` → `int`), `dopisz` (pojawia się `.0`: `int` → `double`), `odwroc` (znak ↔ kod: `char` ↔ `int`), `cudzyslow` (cudzysłowy odpadają albo się pojawiają: `string` ↔ liczba), `zwykla` |

| Operacja | Przykład | Działanie |
|---|---|---|
| `przemien` | `{"przemien": true}` | animacja: to, co ginie, odpada, reszta przelatuje do drugiego pudełka i pojawia się wynik |
| `ustaw` | `{"ustaw": {"z": {…}, "na": {…}, "rzut": "(char)"}}` | nowy przykład (pudełko po prawej znowu puste) |
| `cofnij` | `{"cofnij": true}` | z powrotem przed zamianą |

#### `schemat` — schemat blokowy z pionkiem

Pokazuje, którędy idzie program: polecenia i pytania (warunki) połączone strzałkami z podpisami TAK / NIE. Pionek przejeżdża po strzałce do następnego bloku i zostawia żółty ślad — po kilku ruchach widać całą drogę, którą wybrał program. Pytanie, na które padła odpowiedź, świeci na zielono (`true`) albo na czerwono (`false`).

| Pole definicji | Znaczenie |
|---|---|
| `bloki` | lista `{"id": "war", "tekst": "wiek < 18 ?", "rodzaj": "warunek", "x": 0, "y": 1}`; `x` — kolumna, `y` — wiersz (od 0; ułamek, np. `0.5`, stawia blok pomiędzy) |
| `strzalki` | lista `{"z": "war", "do": "tak", "podpis": "TAK"}`; opcjonalnie `"prosto": true` (prosta, ukośna kreska — jak gałęzie drzewa decyzji) albo `"przez": [[x, y], …]` (punkty załamania w jednostkach siatki, gdy strzałka ma ominąć bloki) |
| `siatka` | `[szerokość kolumny, wysokość wiersza]` w pikselach rysunku, domyślnie `[170, 62]` |

Rodzaje bloków: `blok` (polecenie, domyślny), `warunek` (pytanie: zaokrąglone, niebieskie), `tak` (gałąź prawdy, zielona), `nie` (gałąź fałszu, pomarańczowa). Strzałka sama wybiera drogę: w tej samej kolumnie — prosto w dół albo w górę; w tym samym wierszu — w bok; z pytania do innej kolumny — w bok, a potem w dół (tak jak TAK na schematach strony); z polecenia do innej kolumny — w dół, w bok i znowu w dół (tak schodzą się dwie gałęzie). Podpis TAK jest zielony, NIE — pomarańczowy. Rysunek skaluje się do szerokości panelu, więc ze względu na telefon trzymaj się 2–3 kolumn (drzewo: do 4 krótkich liści), tekstów do ok. 20 znaków i najwyżej 5–6 wierszy.

| Operacja | Przykład | Działanie |
|---|---|---|
| `idz` | `{"idz": "war"}` | pionek idzie do bloku: jeśli z bloku, na którym stoi, prowadzi tam strzałka — jedzie po niej i zostawia ślad; inaczej (pierwszy ruch) od razu staje na bloku |
| `ocen` | `{"ocen": true}`, `{"ocen": {"war1": false, "war2": true}}` | odpowiedź na pytanie: blok pod pionkiem (albo podane bloki) świeci na zielono z dopiskiem `✓ true` albo na czerwono `✗ false`; `null` — bez oceny |
| `ustaw` | `{"ustaw": {"wyn": "cout << b"}}` | nowy tekst bloku |
| `zaznacz` | `{"zaznacz": "war"}`, `{"zaznacz": ["a", "b"]}`, `{"zaznacz": null}` | niebieska ramka wokół bloków (wskazanie bez ruszania pionka) |
| `wyczysc` | `{"wyczysc": true}` | nowe uruchomienie: bez pionka, śladu, ocen i zaznaczeń |

Przejazd pionka trwa ok. 0,5–0,9 s. Następną operację na tym samym elemencie (np. `ocen`) daj kilka słów później — nowy rysunek przerywa jazdę.

#### `kolko` — miejsca w kółku (zawijanie modulo)

Pokazuje `(x + k) % n`. W kole stoi `n` miejsc (godziny na tarczy, dni tygodnia, dzieci w kółku), numerowanych od 0, jak w zegarze: miejsce 0 jest na górze, a kolejne idą zgodnie ze wskazówkami zegara. Pionek idzie o `k` kroków po wewnętrznym torze, a za ostatnim miejscem trafia znowu na pierwsze. Mijane miejsca błyskają, za pionkiem rośnie żółty ślad. Miejsce, na którym pionek stanie, zapala się. Pod kołem może stać rachunek `suma = q · n + r`: `q` to pełne okrążenia liczone od miejsca 0, `r` to miejsce, na którym pionek stoi. Jeśli miejsca mają etykiety, po rachunku stoi też etykieta, np. `14 = 2 · 7 + 0 → Pn`.

| Pole definicji | Znaczenie |
|---|---|
| `n` | liczba miejsc, od 2 do 24 |
| `etykiety` | lista `n` krótkich napisów w miejscach, np. `["Pn", "Wt", …]`. Najlepiej do 3 znaków. Bez tego pola w miejscach stoją numery 0 … n−1 |
| `numery` | małe numery 0 … n−1 obok kółka. Domyślnie `true`, gdy są `etykiety` |
| `wskaznik` | gdzie na początku stoi pionek (np. `20`). Bez tego pola nie ma pionka |
| `srodek` | napis w środku koła, np. `"(20 + 50) % 24"`. Najwyżej 3 wiersze rozdzielone `\n` i ok. 12–15 znaków w wierszu |
| `wzor` | `true`: rachunek pod kołem (domyślnie go nie ma) |

| Operacja | Przykład | Działanie |
|---|---|---|
| `idz` | `{"idz": 50}`, `{"idz": -5}` | pionek idzie o tyle kroków; liczba ujemna oznacza ruch w tył. Do sumy dochodzi `k`. Przy dużym `k` jazda pokazuje najwyżej dwa pełne okrążenia i resztę. Za pełne okrążenia zostaje blade koło, a mocny ślad pokazuje kroki ponad pełne okrążenia |
| `ustaw` | `{"ustaw": 20}`, `{"ustaw": null}` | pionek staje od razu na miejscu `v % n` (suma = `v`, ślad znika); `null` — bez pionka |
| `zaznacz` | `{"zaznacz": 0}`, `{"zaznacz": [0, 1, 2, 3]}`, `{"zaznacz": null}` | niebieska obwódka wokół miejsc |
| `srodek` | `{"srodek": "+10"}`, `{"srodek": null}` | nowy napis w środku |

Jazda trwa 0,4–1,6 s, zależnie od liczby kroków. Następną operację na tym samym kółku daj kilka słów później, bo nowy rysunek przerywa jazdę. Kółko ma na telefonie ok. 230 px wysokości, więc obok niego zmieści się najwyżej jeden mały element.

```json
{"id": "dni", "typ": "kolko", "n": 7, "etykiety": ["Pn", "Wt", "Śr", "Cz", "Pt", "So", "Nd"], "wskaznik": 4, "wzor": true}
```

```json
["Dziś jest ", {"sym": {"dni": {"zaznacz": 4}}}, "piątek. Idziesz o dziesięć dni do przodu: ", {"sym": {"dni": {"idz": 10}}},
 "jedno pełne okrążenie i jeszcze trzy kroki. Wypada poniedziałek."]
```

```json
{"id": "s", "typ": "schemat", "bloki": [
  {"id": "start", "tekst": "wstajesz rano", "x": 0, "y": 0},
  {"id": "war", "tekst": "pada deszcz?", "rodzaj": "warunek", "x": 0, "y": 1},
  {"id": "tak", "tekst": "weź parasol", "rodzaj": "tak", "x": 1, "y": 2},
  {"id": "dalej", "tekst": "wyjdź z domu", "x": 0, "y": 3}
], "strzalki": [
  {"z": "start", "do": "war"},
  {"z": "war", "do": "tak", "podpis": "TAK"},
  {"z": "war", "do": "dalej", "podpis": "NIE"},
  {"z": "tak", "do": "dalej"}
]}
```

```json
["Najpierw ", {"sym": {"s": {"idz": "start"}}}, "wstajesz. Potem pytanie: ", {"sym": {"s": {"idz": "war"}}}, "czy pada deszcz? Pada, ",
 {"sym": {"s": {"ocen": true}}}, "więc to prawda. Idziesz w prawo, ", {"sym": {"s": {"idz": "tak"}}}, "po parasol."]
```

### 6.3 Przykład: `cin` krok po kroku

Kod w scenie jest krótszy niż na stronie (same linie z `main`), więc numery linii w scenie (1–3) są inne niż w bloku `podwojenie.cpp` na stronie (5–7).

```json
{
  "format": "lektor/1",
  "id": "cin",
  "sceny": {
    "podwojenie": {
      "tytul": "cin krok po kroku",
      "uklad": "poziomo",
      "elementy": [
        {"id": "kod", "typ": "kod", "kod": "int n;\ncin >> n;\ncout << n * 2 << \"\\n\";"},
        {"id": "wej", "typ": "wejscie", "tekst": "21\n"},
        {"id": "pam", "typ": "pamiec"},
        {"id": "ekran", "typ": "konsola"}
      ]
    }
  },
  "kroki": [
    {"scena": "podwojenie"},
    {"sym": {"kod": {"linia": 1}, "pam": {"nowa": {"nazwa": "n", "typ": "int"}}}},
    {"podswietl": {"kod": "podwojenie.cpp", "linie": "5"}},
    "Najpierw robimy pudełko na liczbę. Na razie leży w nim przypadkowa wartość.",
    {"sym": {"kod": {"linia": 2}}},
    {"podswietl": {"kod": "podwojenie.cpp", "linie": "6"}},
    "Teraz `cin` czeka, aż ktoś wpisze liczbę.",
    {"sym": {"ekran": {"wpisz": "21\n"}}},
    {"czekaj": 0.5},
    {"sym": {"wej": {"wczytaj": "liczba", "do": "pam.n"}}},
    "Ktoś wpisał dwadzieścia jeden, a `cin` włożył tę liczbę do pudełka `n`.",
    {"sym": {"kod": {"linia": 3}, "ekran": {"wypisz": "42\n"}}},
    {"podswietl": {"wyjscie": "podwojenie.cpp"}, "kolor": "zielony"},
    "Na koniec program wypisuje podwojoną liczbę: czterdzieści dwa."
  ]
}
```

### 6.4 Przykłady: obliczenia i przepełnienie

```json
{
  "format": "lektor/1",
  "id": "int",
  "sceny": {
    "kolejnosc": {
      "tytul": "Kolejność działań",
      "elementy": [{"id": "rach", "typ": "wyrazenie", "tekst": "2 + 3 * 4"}]
    }
  },
  "kroki": [
    {"podswietl": {"kod": "kolejnosc.cpp", "linie": "1"}},
    {"scena": "kolejnosc"},
    "Komputer liczy tak jak na matematyce: najpierw mnożenie.",
    {"sym": {"rach": {"zamien": {"co": "3 * 4", "na": "12", "opis": "najpierw mnożenie"}}}},
    {"czekaj": 0.8},
    {"sym": {"rach": {"zamien": {"co": "2 + 12", "na": "14"}}}},
    {"podswietl": {"wyjscie": "kolejnosc.cpp", "linie": "1"}, "kolor": "zielony"},
    "Wychodzi czternaście, dokładnie tak jak w wyjściu programu.",
    {"podswietl": {"kod": "dzielenie.cpp", "linie": "1"}},
    {"sym": {"rach": {"ustaw": "7 / 2"}}},
    "A teraz dzielenie dwóch liczb całkowitych.",
    {"sym": {"rach": {"zamien": {"co": "7 / 2", "na": "3", "opis": "int / int → int"}}}},
    "Wynik też jest całkowity, więc część po przecinku po prostu znika."
  ]
}
```

```json
{
  "format": "lektor/1",
  "id": "zakresy",
  "sceny": {
    "licznik": {
      "tytul": "Licznik kilometrów w int-cie",
      "elementy": [{"id": "x", "typ": "zakres", "dla": "int", "wartosc": 2147483647}]
    }
  },
  "kroki": [
    {"podswietl": {"kod": "przepelnienie.cpp", "linie": "4-5"}},
    {"scena": "licznik"},
    "Zmienna `x` ma największą wartość, jaką mieści `int`. Licznik stoi na samym końcu.",
    {"sym": {"x": {"dodaj": 1}}},
    {"czekaj": 1},
    {"podswietl": {"wyjscie": "przepelnienie.cpp", "linie": "2"}, "kolor": "czerwony"},
    "Dodajemy jeden i licznik przekręca się na sam dół, do najmniejszej możliwej liczby."
  ]
}
```

## 7. Pytania i pauzy na myślenie

### 7.1 `zatrzymaj`

```json
{"zatrzymaj": "W ilu wierszach pojawią się napisy? Kliknij „Dalej”, gdy masz odpowiedź."}
```

Lektor kończy zdanie, zegar staje, a na pasku pojawia się ten tekst i duży przycisk **Dalej ▶** (spacja też działa). Tekst jest tylko wyświetlany — pytanie zadaj głosem w zdaniu przed `zatrzymaj`.

### 7.2 `pytanie`

```json
{
  "pytanie": "Co wypisze [[`cout << 7 / 2;`|si aut, siedem przez dwa]]?",
  "odpowiedzi": ["`3.5`", "`3`", "`4`"],
  "dobra": 2,
  "dobrze": "Tak! Dwa inty dają inta, więc część po przecinku przepada.",
  "zle": "Nie tym razem. Siedem i dwa to inty, więc wynik też jest intem: trzy."
}
```

- Lektor czyta `pytanie` (przez słownik wymowy), a `odpowiedzi` pokazują się jako przyciski (mogą mieć `` `kod` ``). `dobra` to numer dobrej odpowiedzi, od 1.
- Po kliknięciu dobra odpowiedź robi się zielona (a wybrana zła — czerwona), lektor mówi `dobrze` albo `zle` i pojawia się **Dalej ▶**. Jest jedna próba — żeby odpowiedzieć jeszcze raz, uczeń cofa o 10 s.
- Odpowiedzi nigdzie się nie zapisują.

Na osi czasu `zatrzymaj` i `pytanie` są punktami: zegar stoi, dopóki uczeń nie kliknie. Przyciski −10 s i +10 s działają też w czasie czekania — przeskok liczy się od miejsca stopu, a pominięte pytanie po prostu przepada.

## 8. Czas, pauza i przewijanie o 10 s

### 8.1 Oś czasu

Przed startem odtwarzacz zamienia `kroki` w listę jednostek:

| Jednostka | Z jakich kroków | Czas trwania |
|---|---|---|
| zdanie | każde zdanie z `mow` i z gołego tekstu | z nagraniem: jego odcinek bloku (od środka przerwy przed nim do środka przerwy po nim); bez nagrania: szacowany, potem mierzony |
| cisza | `czekaj` | podany, podzielony przez prędkość |
| akcja | `podswietl`, `odznacz`, `przewin`, `odkryj`, `zakryj`, `scena`, `sym`, `rozdzial` | 0 |
| stop | `zatrzymaj`, `pytanie` | 0 — zegar stoi, dopóki uczeń nie kliknie |

Akcje ze środka zdania (4.5) należą do swojego zdania i mają w nim przesunięcie.

Szacowana długość zdania = liczba znaków do wypowiedzenia (już po słowniku) / (14 × tempo) + 0,3 s przerwy. 14 znaków na sekundę to punkt wyjścia dla polskiej syntezy przy prędkości 1×. Po każdym wypowiedzianym zdaniu odtwarzacz zapamiętuje jego prawdziwą długość i poprawia szacunek dla kolejnych, więc zegar i całkowity czas lekcji z minuty na minutę są dokładniejsze.

Zdanie z nagraniem (9.3) trwa tyle, ile jego odcinek bloku: od środka przerwy przed nim do środka przerwy po nim — naturalne przerwy między zdaniami są już w nagraniu, odtwarzacz niczego nie dokłada — podzielone przez prędkość. Lekcja, której wszystkie zdania mają nagrania, zna więc swój czas dokładnie od pierwszej sekundy.

### 8.2 Przeskok o 10 s

1. Cel = teraz ± 10 s, przycięty do początku i końca lekcji.
2. Cel w środku zdania → start od początku tego zdania. Przeskok do przodu nigdy nie zostaje w miejscu: jeśli to zdanie zaczęło się nie później niż „teraz” (bywa tak przy długich zdaniach), start od następnego. Cel w ciszy → start dokładnie w tym momencie ciszy. Akcje stojące dokładnie w miejscu lądowania (np. na początku rozdziału: tytuł, scena, pierwsze podświetlenie) wykonują się od razu, także gdy lekcja jest zatrzymana.
3. Odtwarzacz przywraca stan strony: usuwa podświetlenia, zamyka odpowiedzi, które sam otworzył, przywraca scenom stan z definicji, chowa panel i przewija do początku sekcji — a potem natychmiast, bez animacji, wykonuje po kolei wszystkie akcje leżące przed nowym miejscem. Stopy po drodze są pomijane.
4. Na koniec przewija stronę (bez animacji) do celu ostatniego przewijania.
5. Jeśli lekcja grała, gra dalej; jeśli była zatrzymana, zostaje zatrzymana w nowym miejscu.

Przykład:

```
0 s         4 s   6 s            11 s              17 s              23 s           28 s
├─zdanie A──┼cisza┼───zdanie B───┼────zdanie C─────┼────zdanie D─────┼───zdanie E───┤
                                 ▲ podświetl linię 5 (akcja, 0 s)
```

- Teraz 14 s (zdanie C, linia 5 jest podświetlona). **−10 s** → cel 4 s, początek ciszy → odtwarzanie rusza od 4 s. Podświetlenie linii 5 znika, bo akcja leży za nowym miejscem — wróci w 11 s.
- Teraz 14 s. **+10 s** → cel 24 s, w środku zdania E → start od początku E (23 s).
- Teraz 9 s (zdanie B). **−10 s** → cel 0 s → od początku lekcji.

### 8.3 Pauza i wznowienie

- Pauza od razu ucisza lektora.
- **Nagranie** staje w miejscu, a wznowienie gra dalej od tego samego słowa — także wtedy, gdy blok stanął sam przed ciszą albo stopem. Akcje, które już się wykonały, zostają; pozostałe czekają na swoje słowa.
- **Syntezę** odtwarzacz przerywa, zamiast ją wstrzymywać (`pause()` syntezatora działa zawodnie). Wznowienie zaczyna bieżące zdanie od początku, a stan strony wraca do chwili sprzed tego zdania, więc akcje ze środka zdania wykonają się znowu we właściwym miejscu.
- Przy syntezie pauza w przerwie tuż po zdaniu przechodzi do następnej jednostki — wznowienie nie powtarza zdania, które już padło. W ciszy odliczanie rusza od miejsca, w którym stanęło.
- Gdy karta przechodzi w tło (np. uczeń otworzył ćwiczenie w nowej karcie), odtwarzacz sam się zatrzymuje.
- **Pauza z zewnątrz:** przycisk na słuchawkach, klawisz multimediów, sterowanie multimediami przeglądarki albo systemu (także na ekranie blokady) i telefon zatrzymują samo nagranie. Lekcja staje razem z nim: przycisk pokazuje ▶, zegar stoi, a ▶ gra dalej od tego samego słowa. Wcześniej lekcja zostawała w stanie „gra”: pasek pokazywał ❚❚ nad ciszą, oś czasu biegła dalej, a kliknięcie ❚❚ tylko pauzowało — wyglądało to tak, jakby wznowienie czasem nie działało.
- Gdy dźwięk ruszy z zewnątrz (np. telefon wznawia go po rozmowie), lekcja gra dalej razem z nim. Na stopie, przy pytaniu i na końcu lekcji taki dźwięk od razu staje.
- **Przyciski multimediów** sterują całą lekcją, a nie samym nagraniem: odtwórz i pauza działają jak ▶/❚❚ (na stopie „odtwórz” = „Dalej”), przewijanie o ±10 s — jak −10 s / +10 s, a suwak w sterowaniu systemu — jak kliknięcie w oś czasu. System pokazuje tytuł lekcji, nauczyciela i czas całej lekcji, a nie pliku bloku.

### 8.4 Prędkość

Przycisk prędkości na pasku (np. „1,25×”) otwiera nad sobą okienko:

- duża bieżąca wartość;
- suwak 0,5–2× co 0,05, z przyciskami − i + po bokach (krok 0,05);
- gotowe prędkości: 0,75×, 1×, 1,25×, 1,5× i 2× (bieżąca jest wyróżniona).

Suwak działa myszą, palcem i strzałkami — po otwarciu okienka fokus stoi już na nim. Okienko zamyka kliknięcie poza nim, ponowne kliknięcie przycisku prędkości albo Esc (wtedy tylko okienko, lekcja gra dalej). Na ekranie dotykowym gałka i przyciski są większe.

Prędkość mnoży `glos.tempo` i `tempo` kroków, a cisza skraca się lub wydłuża proporcjonalnie. Zegar pokazuje czas przy bieżącej prędkości; miejsce na osi czasu się nie zmienia. Wybór obowiązuje do końca wizyty na stronie, także w następnych lekcjach.

Nagranie przyspiesza przeglądarka (`playbackRate`, bez zmiany wysokości głosu): sama prędkość ucznia, w granicach 0,5–2. `tempo` kroków i `glos.tempo` dotyczą tylko syntezy — blok nagrania gra jednym tempem. Zmiana prędkości w trakcie zdania nagrania działa od razu, a dźwięk nie staje nawet na chwilę — suwak można przeciągać w trakcie mowy. Synteza nie zmienia tempa w trakcie wypowiedzi: zdanie zaczyna się od nowa w nowym tempie, gdy suwak na 0,4 s stanie.

### 8.5 Koniec lekcji

Po ostatnim kroku odtwarzacz zdejmuje podświetlenia, chowa panel i pokazuje „Koniec lekcji” z przyciskami **Od początku** i **Do ćwiczeń** (przewija do bloku ćwiczeń sekcji). −10 s z końca wraca do lekcji, zatrzymanej.

## 9. Odtwarzacz

### 9.1 Wymagane zachowanie

- Pasek przyklejony do dołu ekranu, **na całą jego szerokość**. Górną krawędzią biegnie oś czasu ze znacznikami rozdziałów (kliknięcie = przeskok), pod nią: **−10 s**, **▶/⏸**, **+10 s**, nauczyciel · lekcja · rozdział, czas „1:23 / 6:40”, prędkość (przycisk otwiera okienko z suwakiem, 8.4), napisy wł./wył., **✕**.
- Na czas lekcji menu strony chowa się, żeby kod i scena miały więcej miejsca. Na szerokim ekranie scena stoi przy prawej krawędzi, a strona zwęża się obok niej (6.1); gdy lektor nic nie pokazuje, scena wyświetla **plan lekcji**: rozdziały z czasami, bieżący wyróżniony, kliknięcie = przeskok.
- Napisy: bieżące zdanie tak, jak w skrypcie (z czcionką kodu) — **domyślnie wyłączone**, włącza je przycisk CC, a przeglądarka zapamiętuje wybór (`localStorage`, klucz `lektor-napisy`; w kluczu `lektor-tempo` odtwarzacz pamięta zmierzone tempo każdego głosu). Komunikaty odtwarzacza („Wczytuję lekcję…”, napis z `czekaj`) widać zawsze, a bez nagrań i bez polskiego głosu napisy są włączone na stałe, bo to jedyny przekaz.
- Klawiatura (poza polami tekstowymi): spacja — start, pauza, „Dalej”; strzałki ← i → — −10 s i +10 s; Esc — zamknięcie lekcji, a przy otwartym okienku prędkości — tylko okienka. Na suwaku prędkości strzałki zmieniają prędkość, a nie przewijają lekcji; spacja działa tam jak wszędzie.
- Przyciski multimediów (klawiatura, słuchawki, ekran blokady, sterowanie w przeglądarce) sterują lekcją, a pauza z zewnątrz zatrzymuje lekcję razem z dźwiękiem (8.3).
- Głos: gdy manifest ma `glos.nagrania`, lektor mówi **nagraniami** (9.3) — także teksty `pytanie`, `dobrze` i `zle`. Syntezę słychać tylko w zdaniach bez nagrania. Głos syntezy: najpierw głos w języku `glos.jezyk`, którego nazwa zawiera kolejny fragment z `glos.preferowane`; potem dowolny głos w tym języku. Bez nagrań i bez polskiego głosu lekcja działa w **trybie napisów**: zegar idzie według szacunku, a pasek informuje: „Ta przeglądarka nie ma polskiego głosu — lekcja pokaże napisy”.
- Blok nagrania, który nie wczyta się w 30 s albo nie ruszy w 8 s od wczytania, zastępuje synteza — tylko w bieżącym zdaniu; następne zdanie znowu próbuje nagrania.
- Gdy wypowiedź syntezy nie ruszy w ciągu 2,5 s, odtwarzacz ponawia ją raz. Gdy nie ruszy w 6 s, to zdanie pokazuje tylko w napisach, a po dwóch takich zdaniach z rzędu przechodzi w tryb napisów do końca lekcji.
- Lekcja startuje tylko po kliknięciu (przeglądarki blokują dźwięk bez kliknięcia) i nigdy sama. Jeśli przeglądarka mimo to nie pozwoli zagrać nagrania, lekcja staje z napisem „Kliknij ▶, żeby lektor zaczął mówić.”
- Naraz gra jedna lekcja; start innej kończy poprzednią.
- ✕ zamyka lekcję i sprząta: znikają podświetlenia i panel, zamykają się odpowiedzi otwarte przez lektora. Przewinięcie strony zostaje.
- Uczeń może przewijać sam — odtwarzacz z nim nie walczy. Następne `podswietl` albo `przewin` wróci do lektora, a jeśli bieżące podświetlenie jest poza ekranem, pojawia się przycisk „↩ Wróć do lektora”.
- `prefers-reduced-motion`: bez płynnego przewijania i animacji — stany zmieniają się od razu.
- Błąd w skrypcie nigdy nie zatrzymuje lekcji: krok, którego nie da się wykonać, jest pomijany z ostrzeżeniem w konsoli.

### 9.2 Tryb sprawdzania

Strona otwarta z `?lektor=sprawdz` (albo `?lektor=sprawdz&lekcja=cout` dla jednej lekcji): odtwarzacz wczytuje lekcje z manifestu, nic nie mówi i pokazuje raport:

- błędy JSON-a i budowy: nieznane klucze, brakujące pola, dwa klucze główne w kroku;
- cele, których nie ma na stronie, i cele wieloznaczne bez `ktory`;
- operacje na nieistniejących scenach, elementach i zmiennych, linie poza kodem, `zamien` bez dopasowania — bo odtwarzacz „na sucho” wykonuje całą lekcję;
- dla każdej lekcji: liczbę zdań, ile z nich ma nagranie i w ilu blokach, czas (dokładny dla zdań z nagraniem, szacowany dla reszty) i najdłuższe zdania;
- **brakujące nagrania**: w manifeście z `glos.nagrania` każde zdanie i każdy tekst pytania bez nagrania to błąd „brak nagrania (uruchom: node lektor/nagraj.js)”, a brak spisu nagrań lekcji (albo spis w starym formacie) — błąd lekcji;
- **granice nagrań**: odtwarzacz dekoduje bloki (Web Audio) i sprawdza, że każde miejsce, w którym nagranie rusza albo staje — początek odtwarzania, przed `czekaj`, `zatrzymaj` i `pytanie`, koniec bloku — wypada w ciszy (poniżej −50 dB w ±40 ms). Inne miejsce to ostrzeżenie „nagranie staje w dźwięku…”: słychać by tam ucięte słowo. W statystykach lekcji: „ruszają i stają w ciszy: N/N”;
- wszystkie zdania dokładnie tak, jak trafią do mowy (po słowniku), każde z przyciskiem odsłuchu — gra odcinek bloku z tym zdaniem, a bez nagrania syntezę — do sprawdzenia wymowy.

Do testów służą też:

- `?lektor-glos=brak` — wymusza tryb napisów (np. żeby przejść lekcję bez dźwięku), a `?lektor-glos=Paulina` wybiera głos syntezy po fragmencie nazwy, w dowolnym języku; oba wyłączają nagrania;
- w konsoli przeglądarki obiekt `window.lektor`: `start('cout')` (albo `start({sekcja, tytul, sceny, kroki})` — lekcja próbna podana wprost, np. do wypróbowania nowej sceny; taka lekcja nie ma nagrań), `stan()` (m.in. `nagrania` — ile zdań lekcji ma nagranie, `nagranie` — czy bieżąca jednostka gra z nagrania, `blok` — plik jej bloku, `wNagraniu` — sekunda bloku w elemencie audio), `graj()`, `pauza()`, `skocz(10)`, `dalej()`, `doZdania('fragment napisu')`, `doJednostki(k)` (przeskok do k-tej jednostki osi czasu), `os()`, `podswietlenia()` (dla bieżących podświetleń: styl, typ celu, `prostokaty` — widoczna część celu, którą ma obrysować warstwa, i `calosc` — cały cel; do porównania z tym, co narysowane), `zamknij()`.

### 9.3 Nagrania głosu (ElevenLabs)

Lektor mówi głosem „Niemek - Socail Media” z ElevenLabs (tak, z literówką, nazywa się ten głos w ElevenLabs), model **Eleven v4** (`eleven_v4`). Nagrania powstają z wyprzedzeniem; strona niczego nie generuje i nie łączy się z ElevenLabs — odtwarza gotowe pliki z serwera, więc klucz API nigdy nie trafia do przeglądarki.

**Bloki zamiast zdań.** Lekcji nie nagrywamy zdanie po zdaniu, tylko w długich **blokach**: kilkadziesiąt kolejnych zdań (do 1800 znaków, ok. 2 minut mowy) w jednym zapytaniu — także ponad akcjami, `czekaj`, `zatrzymaj` i `pytanie`. Lektor mówi więc jednym ciągiem, z naturalnymi przerwami między zdaniami. Osobne nagrania zdań (do grudnia 2026) dawały przerwy po każdym zdaniu, szum ucinany na brzegach plików i skoki barwy oraz głośności (do 7 dB) między zdaniami — w bloku tego nie ma, a tło v4 to czysta cisza (ok. −86 dB). Z czasów znaków, które zwraca ElevenLabs, generator zapisuje początki słów i granice każdego zdania w bloku, a granice wyrównuje potem do ciszy w samym pliku.

Odtwarzacz gra blok ciągiem: na granicy zdań przesuwa tylko oś czasu, a dźwięk biegnie dalej. Nagranie staje dopiero przed ciszą (`czekaj`), stopem (`zatrzymaj`, `pytanie`), zdaniem z innego bloku albo zdaniem bez nagrania — w połowie naturalnej przerwy między zdaniami, gdzie jest cisza — i potem rusza z tego samego miejsca. Przeskok i znacznik rozdziału przewijają blok na początek zdania. Teksty `pytanie`, `dobrze` i `zle` to osobne krótkie nagrania (mówione poza osią czasu).

**Pliki.** `lektor/nagrania/glos.json` ustala głos (`glosId`), model (`eleven_v4`), format (`mp3_44100_64`), ziarno (`seed`) i ustawienia głosu. Dla każdej lekcji generator zapisuje spis `lektor/nagrania/<strona>/<lekcja>.json` i folder `<lekcja>/` z plikami mp3 bloków i tekstów pytań. Manifest wskazuje folder spisów polem `glos.nagrania` (względem manifestu); bez tego pola lekcje mówi synteza.

```json
{
  "format": "lektor-nagrania/2",
  "glos": "Niemek - Socail Media",
  "model": "eleven_v4",
  "bloki": [
    {"plik": "int/3f2a9c01d4e7.mp3", "d": 98.412, "zdania": [
      {"m": "Czas na konkrety.", "od": 0, "do": 1.42, "s": [[0,0.04],[5,0.41],[8,0.55]]},
      {"m": "Typ int przechowuje liczby całkowite.", "od": 1.42, "do": 4.1, "s": [[0,1.6],[4,1.83]]}
    ]}
  ],
  "teksty": {
    "Ile bajtów zajmuje int?": {"plik": "int/9c1d77e0b2aa.mp3", "d": 1.9}
  }
}
```

- `bloki` — w kolejności lekcji. `plik` — względem folderu spisu; nazwa to początek skrótu SHA-1 z głosu, modelu, formatu, ustawień, ziarna i tekstu bloku, więc ten sam tekst w tym samym głosie ma zawsze ten sam plik. `d` — długość w sekundach;
- `zdania` — kolejne zdania bloku: `m` — tekst dokładnie tak, jak trafia do mowy (po słowniku 4.3, bez znaczników); `od`, `do` — granice zdania w sekundach bloku; `s` — początki słów `[miejsce w tekście zdania, sekunda bloku]`. Akcja ze środka zdania (4.5) rusza z początkiem pierwszego słowa od swojego miejsca;
- granica dwóch zdań leży **w środku ciszy** między nimi, odczytanej z samego pliku mp3. Czasy znaków z ElevenLabs tu nie wystarczą: v4 rozciąga je na przerwę (kropka, spacja, a czasem i ostatnia litera trwają aż do następnego słowa), więc granica liczona z nich — nawet od końca ostatniej litery — trafiała w słowo: 230 z 711 granic na pierwszej stronie leżało głośniej niż −50 dB, 201 z nich w środku słowa. Generator czyta więc z każdej granulki mp3 (13 ms) jej `global_gain` — krok kwantyzacji, który koder ustawia według głośności: przy ciszy do ok. 146, w mowie 150–185 — i stawia granicę na środku najdłuższej ciszy (co najmniej 6 granulek, ok. 80 ms) między początkiem ostatniego słowa zdania a początkiem pierwszego słowa następnego (+0,25 s, bo i on bywa spóźniony); przy krótszej przerwie — w najcichszym miejscu. Po wyrównaniu 701 z 711 granic leży w ciszy poniżej −50 dB, a pozostałe poniżej −37 dB (cichy wdech albo dźwięczny początek „d”). Wyrównanie nie dekoduje dźwięku i nic nie kosztuje: generator robi je także dla bloków nagranych wcześniej, a kolejne uruchomienie niczego już nie przesuwa. Pierwsze zdanie bloku zaczyna się 0,35 s przed pierwszą literą, ostatnie kończy 0,35 s po ostatniej; dłuższa cisza na brzegach pliku odpada;
- `teksty` — nagrania tekstów `pytanie`, `dobrze` i `zle` (klucz — tekst po słowniku).

Blok pasuje do lekcji tylko w całości: jego zdania muszą stać w lekcji kolejno, tak jak zostały nagrane. Zdania spoza pasujących bloków (skrypt zmieniony, a nie nagrany od nowa) mówi synteza, a tryb sprawdzania pokazuje je jako błąd.

**Nagrywanie.** Po każdej zmianie tekstów lekcji — `mow`, gołego tekstu, `pytanie`, `dobrze`, `zle` albo słownika `wymowa` — trzeba nagrać zmienione bloki:

```
node lektor/nagraj.js --sucho            podział na bloki, szwy i to, co trzeba nagrać (bez klucza i kosztów)
node lektor/nagraj.js                    nagrywa brakujące bloki wszystkich stron z glos.nagrania
node lektor/nagraj.js --lekcja=int,cin   tylko te lekcje
node lektor/nagraj.js --sprzataj         do tego usuwa mp3, których nie używa już żaden spis
node lektor/nagraj.js --od-nowa          dzieli lekcje na bloki od zera (zwykle zostają bloki poprzedniego nagrania)
node lektor/nagraj.js --mimo             nagrywa, nawet gdy według konta może zabraknąć kredytów
```

- Generator dzieli lekcje na zdania tymi samymi funkcjami co odtwarzacz (uruchamia `lektor.js` w Node), więc teksty w spisie zgadzają się co do znaku. Spis zapisuje się po każdym nagraniu, więc przerwane nagrywanie wystarczy uruchomić jeszcze raz.
- **Podział na bloki.** Blok ma najwyżej 1800 znaków. Dłuższą lekcję generator dzieli tam, gdzie szew najmniej słychać: na stopie (uczeń i tak klika „Dalej”), potem w ciszy `czekaj`, na początku rozdziału, między zdaniami — nigdy w środku zdania; z równie dobrych miejsc bierze najpóźniejsze, żeby bloków było jak najmniej. `--sucho` pokazuje rozmiary bloków i szwy między nimi: `‖` stop, `~` cisza, `§` rozdział, `/` zwykła granica zdań, `!` środek zdania (przeciętego przy 180 znakach). Na szwie `‖` i `~` nic nie słychać; na `§`, `/` i `!` przerwa jest trochę dłuższa (ok. 0,7 s) i może się lekko zmienić barwa głosu.
- **Poprawki.** Blok z poprzedniego nagrania zostaje, dopóki jego zdania stoją w lekcji kolejno — zmiana jednego zdania nagrywa od nowa tylko blok, w którym ono jest. Krótki nowy kawałek (poniżej 500 znaków) nie zostaje osobnym blokiem, jeśli szew przy nim nie wypada na stopie: generator nagrywa go razem z sąsiednim blokiem.
- **Równa barwa.** Każdy blok dostaje jako kontekst koniec poprzedniego i początek następnego (`previous_text`, `next_text`, po 400 znaków), a tekst pytania — mowę tuż przed nim; wszystko z tym samym ziarnem (`seed`).
- Klucz API: zmienna `ELEVENLABS_API_KEY` albo plik `.claude/elevenlabs-klucz.txt`. Folder `.claude/` jest poza gitem, a repozytorium jest publiczne — klucza nie wolno commitować. Klucz potrzebuje uprawnienia Text to Speech; gdy może też czytać dane konta (User), generator przed nagrywaniem sprawdza, czy starczy kredytów (`--mimo` nagrywa mimo ostrzeżenia). Błąd klucza albo brak kredytów przerywa nagrywanie.
- **Koszt:** Eleven v4 liczy ok. 0,2 kredytu za znak, krótkie teksty trochę więcej (nagłówek `character-cost`; `--sucho` podaje liczbę znaków). Cała strona typy-zmiennych — 11 lekcji, 40 tys. znaków w 29 blokach i 36 tekstach pytań — kosztowała 8201 kredytów.
- Zmiana `glos.json` (inny głos, model, ziarno albo ustawienia) zmienia nazwy wszystkich plików, czyli oznacza nagranie wszystkiego od nowa; `--sprzataj` usuwa potem stare pliki.
- Po nagraniu: `?lektor=sprawdz` (9.2) — zero błędów znaczy, że każde zdanie ma nagranie, a „ruszają i stają w ciszy: N/N” bez ostrzeżeń — że nigdzie nie słychać uciętego słowa. Ostrzeżenie mimo wyrównania znaczy, że lektor nie zrobił tam prawie żadnej przerwy: zmień trochę tekst wokół tego miejsca (np. zakończ zdanie kropką albo podziel je) i nagraj blok jeszcze raz. Zdanie bez nagrania i tak zadziała (mówi je synteza), ale innym głosem.

## 10. Jak pisać dla początkujących

Odbiorca: osoba, która nigdy nie programowała i przerobiła wcześniejsze tematy T-Olimpians (przed typami zmiennych — tylko Setup).

1. **Lektor prowadzi, strona jest tablicą.** Nie czytaj strony słowo w słowo: mów krócej, własnymi słowami, i podświetleniem pokazuj, o czym mowa. Uczeń przeczyta stronę później.
2. **Jedno zdanie — jedna myśl.** Najwyżej ok. 20 słów (150 znaków). Każde nowe słowo (zmienna, typ, kompilator) wyjaśnij przy pierwszym użyciu i trzymaj się porównań ze strony: pudełko z nazwą, licznik kilometrów.
3. **Mów do ucznia na „ty”, ciepło i bez pośpiechu.** Wybieraj formy bez rodzaju: „spróbuj”, „zobacz”, „masz już”, zamiast „zrobiłeś” czy „zrobiłaś”.
4. **Rytm części:** zapowiedź → przykład na stronie → symulacja krok po kroku → pytanie → odpowiedź → podsumowanie. Rozdział co 1–2 minuty, cała lekcja sekcji 4–8 minut.
5. **Każdą linię kodu najpierw wyjaśnij, potem „uruchom”:** strzałka przy linii w scenie, a za nią zmiana w pamięci, na ekranie albo w danych.
5a. **Pokazuj, o czym mówisz.** Każdy rozdział ma scenę, a obraz zmienia się w trakcie zdania, przy słowie, którego dotyczy: cukierki grupują się, gdy mówisz „pełne grupy”, lampka gaśnie przy „fałsz”, ułamek odpada przy „znika”. Metafory ze strony (pudełko, licznik kilometrów, szuflady) zamieniaj w animację, a w „Sprawdź się” po odsłonięciu odpowiedzi pokaż, jak do niej dojść.
6. **Zgaduj, zanim sprawdzisz** (tak jak radzi strona): przed odkryciem odpowiedzi quizu albo wyniku programu zadaj pytanie i daj `zatrzymaj` lub `pytanie`. Co najmniej dwa takie miejsca na lekcję.
7. **Podświetlaj to, o czym właśnie mówisz** — w chwili, gdy zaczynasz o tym mówić. Jedna rzecz naraz; przy zmianie tematu `odznacz`.
8. **Pauzy:** mało. Przerwy między zdaniami są już w nagraniu, więc `czekaj` (0,5–1,5 s) stawiaj tylko wtedy, gdy uczeń ma na coś popatrzeć — krok animacji, wynik na ekranie. Gdy uczeń ma pomyśleć, użyj `zatrzymaj` albo `pytanie`, a nie długiej ciszy (14).
9. **Wymowa:** kod w `` ` ``; ułamki, działania i symbole przez `[[…|…]]`; bez skrótów. Sprawdź w trybie sprawdzania.
10. **Nie wychodź poza sekcję.** Nie używaj tego, czego uczeń jeszcze nie zna (np. `if` w części o zmiennych). Jeśli coś przyjdzie później, powiedz: „wrócimy do tego w części o …”.
11. **Na koniec:** podsumowanie w 2–3 zdaniach, podświetlenie ćwiczeń (`{"cwiczenia": true}`) i zachęta, żeby zacząć od łatwych. W pierwszej lekcji strony można pokazać filmy OKI (`{"css": "#filmy", "zakres": "strona"}`) jako uzupełnienie dla tych, którzy wolą oglądać.
12. **Małe sceny:** do ok. 8 linii kodu i najwyżej 4 elementy (im mniej, tym lepiej), ekran do 6 wierszy — panel musi zmieścić się na telefonie. W scenie wystarczy często sam środek `main`, jak w przykładzie z `cin` (6.3). Na telefonie (375 × 812) panel ma ok. 300 px treści: kod zajmuje 36 px + 22 px na linię, pamięć z jednym rzędem zmiennych ok. 100 px, ekran 64 px + 22 px na każdy wiersz ponad pierwszy, schemat do 30vh, kółko do 28vh (ok. 230 px), odstęp 12 px. Kod + ekran albo kod + pamięć mieszczą się mniej więcej do 6 linii kodu, a kod + pamięć + ekran razem — nigdy. Wtedy odtwarzacz przewija panel do tego, co się właśnie zmieniło (13), ale uczeń nie widzi wszystkiego naraz.

## 11. Przykład: lekcja 01

### 11.1 Manifest strony typy-zmiennych

`lektor/skrypty/typy-zmiennych.json` — po jednej lekcji na każdą część z Mapy lekcji:

```json
{
  "format": "lektor/1",
  "strona": "c++_logika/typy-zmiennych.html",
  "tytul": "Typy zmiennych w C++",
  "glos": {"jezyk": "pl-PL", "preferowane": ["Zofia", "Marek", "Google polski", "Paulina", "Zosia"]},
  "wymowa": {"PI": "pi"},
  "lekcje": [
    {"id": "cout", "sekcja": "cout", "tytul": "Pierwszy program i cout", "plik": "typy-zmiennych/cout.json"},
    {"id": "zmienna", "sekcja": "zmienna", "tytul": "Zmienna — pudełko z nazwą", "plik": "typy-zmiennych/zmienna.json"},
    {"id": "cin", "sekcja": "cin", "tytul": "Wczytywanie danych — cin", "plik": "typy-zmiennych/cin.json"},
    {"id": "int", "sekcja": "int", "tytul": "int — liczby całkowite", "plik": "typy-zmiennych/int.json"},
    {"id": "double", "sekcja": "double", "tytul": "double — liczby z przecinkiem", "plik": "typy-zmiennych/double.json"},
    {"id": "char", "sekcja": "char", "tytul": "char — pojedyncze znaki", "plik": "typy-zmiennych/char.json"},
    {"id": "string", "sekcja": "string", "tytul": "string — tekst", "plik": "typy-zmiennych/string.json"},
    {"id": "bool", "sekcja": "bool", "tytul": "bool — prawda i fałsz", "plik": "typy-zmiennych/bool.json"},
    {"id": "const-auto", "sekcja": "const-auto", "tytul": "const i auto", "plik": "typy-zmiennych/const-auto.json"},
    {"id": "zakresy", "sekcja": "zakresy", "tytul": "Zakresy typów i long long", "plik": "typy-zmiennych/zakresy.json"},
    {"id": "konwersje", "sekcja": "konwersje", "tytul": "Konwersje i rzutowanie", "plik": "typy-zmiennych/konwersje.json"}
  ]
}
```

### 11.2 Lekcja do części 01

`lektor/skrypty/typy-zmiennych/cout.json` w skróconej wersji: pokazuje wszystkie rodzaje kroków na prawdziwej treści części „01 — Pierwszy program” (pełna lekcja omawia jeszcze działania w `cout`, znaki specjalne i błędy kompilacji). Wszystkie cele istnieją na stronie.

```json
{
  "format": "lektor/1",
  "id": "cout",
  "sceny": {
    "program": {
      "tytul": "Co robi komputer",
      "uklad": "poziomo",
      "elementy": [
        {"id": "kod", "typ": "kod", "z": "pierwszy.cpp"},
        {"id": "ekran", "typ": "konsola"}
      ]
    },
    "dwa-cout": {
      "tytul": "Dwa razy cout",
      "uklad": "poziomo",
      "elementy": [
        {"id": "kod", "typ": "kod", "z": "bez_nowej_linii.cpp"},
        {"id": "ekran", "typ": "konsola", "spacje": true}
      ]
    }
  },
  "kroki": [
    {"rozdzial": "Szkielet programu"},
    {"przewin": {"naglowek": "Szkielet programu"}, "gdzie": "gora"},
    "Cześć! W tej części napiszesz swój pierwszy program w C++.",
    "Program to przepis dla komputera. Komputer wykonuje polecenia po kolei, od góry do dołu, i niczego się nie domyśla.",
    {"podswietl": {"kod": "pierwszy.cpp"}},
    "Oto najprostszy program na świecie. Wypisuje na ekran jedno słowo.",
    {"czekaj": 1},
    {"mow": [
      "Na samej górze są ",
      {"podswietl": {"kod": "pierwszy.cpp", "linie": "1-2"}},
      "dwie linijki formułki, a niżej ",
      {"podswietl": {"kod": "pierwszy.cpp", "linie": "4-7"}},
      "najważniejsza część: funkcja `main`."
    ]},
    {"podswietl": {"ramka": "Na razie — formułka"}, "kolor": "zielony"},
    "Formułkę na razie przepisuj zawsze tak samo. Zmieniać będziesz tylko to, co stoi między klamrami.",

    {"rozdzial": "cout, czyli ekran"},
    {"scena": "program"},
    {"sym": {"kod": {"linia": 5}}},
    {"podswietl": {"kod": "pierwszy.cpp", "linie": "5"}},
    "Zobaczmy, co się dzieje, gdy program działa. Komputer dochodzi do tej linijki.",
    {"podswietl": {"kod": "pierwszy.cpp", "fragment": "cout"}, "dymek": "ekran"},
    "Słowo `cout` oznacza ekran.",
    {"podswietl": {"kod": "pierwszy.cpp", "fragment": "<<"}, "dymek": "kierunek"},
    "Strzałki pokazują kierunek: to, co stoi po ich prawej stronie, płynie na ekran.",
    {"podswietl": {"kod": "pierwszy.cpp", "fragment": "\"Czesc!\""}},
    "Tekst w cudzysłowie pojawi się na ekranie znak w znak.",
    {"sym": {"ekran": {"wypisz": "Czesc!"}}},
    {"czekaj": 0.8},
    {"podswietl": {"kod": "pierwszy.cpp", "fragment": ";", "linie": "5"}, "kolor": "pomaranczowy", "dymek": "średnik"},
    "Na końcu stoi średnik. Każde polecenie kończy się średnikiem, tak jak zdanie kończy się kropką.",
    {"sym": {"kod": {"linia": 6}}},
    {"podswietl": {"kod": "pierwszy.cpp", "linie": "6"}},
    "Ostatnia linijka mówi: program zakończył się poprawnie.",
    {"sym": {"kod": {"linia": null}}},

    {"rozdzial": "Nowa linia"},
    {"scena": "dwa-cout"},
    {"podswietl": {"kod": "bez_nowej_linii.cpp"}},
    "A teraz zagadka. Ten program ma dwa polecenia `cout`, jedno pod drugim. W ilu wierszach pojawią się napisy?",
    {"zatrzymaj": "W ilu wierszach pojawią się napisy? Kliknij „Dalej”, gdy masz odpowiedź."},
    {"sym": {"kod": {"linia": 1}, "ekran": {"wypisz": "Ala"}}},
    {"czekaj": 0.6},
    {"sym": {"kod": {"linia": 2}, "ekran": {"wypisz": "ma kota"}}},
    {"podswietl": {"wyjscie": "bez_nowej_linii.cpp"}, "kolor": "czerwony", "dymek": "jeden wiersz"},
    "W jednym! Napisy skleiły się w Alama kota, bo `cout` nie przechodzi sam do nowej linii.",
    {"sym": {"kod": {"ustaw": {"z": "z_nowa_linia.cpp"}}, "ekran": {"wyczysc": true}}},
    {"podswietl": {"kod": "z_nowa_linia.cpp", "linie": "1", "fragment": "\\n"}, "dymek": "nowa linia"},
    "Żeby przejść do nowej linii, dopisujemy na końcu napisu `\\n`. Dla komputera to jeden znak: przejdź niżej.",
    {"sym": {"kod": {"linia": 1}, "ekran": {"wypisz": "Ala\n"}}},
    {"czekaj": 0.6},
    {"sym": {"kod": {"linia": 2}, "ekran": {"wypisz": "ma kota\n"}}},
    {"podswietl": {"wyjscie": "z_nowa_linia.cpp"}, "kolor": "zielony"},
    "Teraz każdy napis ma swój wiersz.",
    {"scena": null},

    {"rozdzial": "Sprawdź się"},
    {"podswietl": {"quiz": 2}},
    "Spójrz na to pytanie. Co wypisze ten fragment?",
    {"zatrzymaj": "Odpowiedz w głowie, a potem kliknij „Dalej”."},
    {"odkryj": {"quiz": 2}},
    {"podswietl": {"quiz": 2, "czesc": "odpowiedz"}, "kolor": "zielony"},
    "Dziewięćdziesiąt sześć. Komputer policzył oba działania i wypisał wyniki jeden za drugim, bez spacji.",
    {
      "pytanie": "Co wypisze [[`cout << \"2 + 3\";`|si aut, dwa plus trzy w cudzysłowie]]?",
      "odpowiedzi": ["`5`", "`2 + 3`", "błąd kompilacji"],
      "dobra": 2,
      "dobrze": "Brawo! Tekst w cudzysłowie wypisuje się dokładnie tak, jak go zapisano.",
      "zle": "Nie tym razem. Cudzysłów robi z działania zwykły tekst, więc na ekranie pojawi się dwa plus trzy."
    },

    {"rozdzial": "Ćwiczenia"},
    {"podswietl": {"cwiczenia": true}},
    "To wszystko w tej części. Teraz twoja kolej.",
    {"podswietl": {"cwiczenia": "tz-witaj"}, "kolor": "zielony"},
    "Zacznij od zadania Witaj, świecie. Napisz program u siebie, a potem wyślij go do sprawdzarki. Powodzenia!"
  ]
}
```

Co się w nim dzieje:

- **Szkielet programu** — lektor przewija do części 01, wskazuje blok `pierwszy.cpp` i w środku jednego zdania przesuwa podświetlenie z formułki na `main`.
- **cout, czyli ekran** — scena „program” wykonuje kod linia po linii, a `Czesc!` pojawia się na ekranie symulacji.
- **Nowa linia** — zagadka z `zatrzymaj`, symulacja sklejania napisów, potem `\n` i wynik w dwóch wierszach.
- **Sprawdź się** — pytanie ze strony (z odkryciem odpowiedzi) i `pytanie` z wyborem.
- **Ćwiczenia** — wskazanie bloku ćwiczeń i pierwszego zadania.

## 12. Ściąga

```
KROKI      "tekst" · mow (+tempo) · czekaj (+napis) · rozdzial
           podswietl (+styl kolor dymek dodaj nazwa bezPrzewijania skupienie) · odznacz
           przewin (+gdzie) · odkryj · zakryj · scena (+odNowa) · sym (+w)
           zatrzymaj · pytanie (+odpowiedzi dobra dobrze zle) · {"//": "komentarz"}
W MOWIE    `kod` · [[pokaż|czytaj]] · **pogrubienie** · akcje w tablicy mow
CELE       css · kod (+linie fragment) · wyjscie · wejscie · tekst · akapit · naglowek
           ramka · karta · tabela (+wiersz kolumna) · quiz (+czesc) · cwiczenia
           do każdego: ktory · w · zakres
ELEMENTY   kod: linia zaznacz ustaw              konsola: wypisz (+z) wpisz wyczysc ustaw
           wejscie: wczytaj (+do separator) ustaw pozycja
           pamiec: nowa ustaw usun zaznacz blad kopiuj
           wyrazenie: zaznacz zamien ustaw       tabela: zaznacz ustaw dodaj
           napis: zaznacz ustaw dopisz           zakres: ustaw dodaj pomnoz
           notatka: ustaw rodzaj                 kropki: grupuj ustaw zaznacz
           licznik: dodaj ustaw                  bity: ustaw dodaj zaznacz
           lampki: ustaw dodaj wyczysc           prosta: punkt usun zaznacz
           przemiana: przemien ustaw cofnij      schemat: idz ocen ustaw zaznacz wyczysc
           kolko: idz ustaw zaznacz srodek
           każdy: pokaz ukryj mrugnij
NAGRANIA   manifest: glos.nagrania · głos: lektor/nagrania/glos.json (Eleven v4, bloki do 1800 znaków)
           po zmianie tekstów: node lektor/nagraj.js (+--lekcja= --sucho --sprzataj --od-nowa --mimo)
           potem ?lektor=sprawdz — 0 błędów i „ruszają i stają w ciszy: N/N”
ZALECENIA  v4 · nagrania tylko w blokach · mało czekaj (tylko na animację) · bez tempo · 2–3 stopy na lekcję (14)
```

## 13. Uwagi do implementacji

- **Synteza:** `speechSynthesis` i `SpeechSynthesisUtterance` z `lang` i `voice`; lista głosów przychodzi asynchronicznie (zdarzenie `voiceschanged`). Najlepiej brzmią głosy „Natural” w Edge (Zofia, Marek); w Chrome — „Google polski”, w Windows — Paulina, u Apple — Zosia.
- **Kliknięcie przed mową:** Chrome wymaga interakcji przed pierwszym `speak()`, a iOS — wywołania `speak()` bezpośrednio w obsłudze kliknięcia.
- **Głosy „Google …” w Chrome** urywają wypowiedzi po ok. 15 s i nie wysyłają zdarzeń `boundary` — stąd wypowiedź na zdanie, cięcie długich zdań i zegar zdania.
- **Zegar zdania (moment akcji):** miejsce w zdaniu liczymy w „znakach mowy”: litera = 1, liczba tyle, ile liter ma przeczytana słownie („17” → „siedemnaście”), przecinek i kropka to krótkie pauzy. Wypowiedź trwa ≈ a + W / v, gdzie W to „znaki mowy” zdania, v — tempo głosu, a — cisza na początku i na końcu (Paulina: v ≈ 19, a ≈ 0,9 s; pierwsze słowo pada po ok. 0,15 s). Prostą dopasowujemy do czasów od `start` do `end` ostatnich zdań (nowsze ważą więcej) i pamiętamy dla każdego głosu w `localStorage` (`lektor-tempo`). Samo „długość / tempo” bez narzutu sprawia, że zegar w środku zdania się spóźnia — tak wcześniej akcje czekały i dopiero na końcu zdania wykonywały się naraz.
- **Zdarzenia `boundary` nie są pewne:** bywa tylko `sentence` na starcie, słowa przychodzą paczkami (kilka w jednej chwili) albo dużo przed dźwiękiem. Bierz tylko `word`, a głosowi zaufaj dopiero po kilku słowach w rozsądnym rytmie; przy paczkach lub zdarzeniach mocno przed czasem przejdź na sam zegar. Zegar działa zawsze — przy zaufanych zdarzeniach jako zabezpieczenie z zapasem 0,6 s — żeby żadna akcja nie czekała do końca zdania.
- **Pauza syntezy:** `pause()` i `resume()` syntezatora bywają zepsute (Android, głosy sieciowe), dlatego pauza to `cancel()`, a wznowienie — zdanie od początku. Po `cancel()` ignoruj spóźnione zdarzenia `end` starej wypowiedzi (np. po jej numerze). Nagranie wstrzymuje zwykłe `pause()` elementu audio.
- **Nagrania:** jeden `HTMLAudioElement` na całą lekcję. iOS pozwala grać tylko elementowi, który ruszył w obsłudze kliknięcia, dlatego kliknięcie startu od razu gra w nim ułamek sekundy ciszy (WAV w `data:`). Bieżący i następny blok pobieraj z wyprzedzeniem jako `blob:` (`fetch` → `URL.createObjectURL`) — wtedy zmiana bloku i przewijanie nie czekają na sieć (zmierzone: następny blok rusza ok. 0,2 s po „Dalej”); po zamknięciu lekcji zwolnij je (`revokeObjectURL`).
- **Ciągłość bloku:** na granicy zdań nie dotykaj elementu audio. Koniec zdania wykrywa pętla co 30 ms (`currentTime >= do`), a gdy do granicy zostaje mniej niż 70 ms, kończy je osobny `setTimeout` — 20 ms przed granicą. Sama pętla zatrzymywała blok do 30 ms za granicą, a timer bywa spóźniony o kilkanaście ms, gdy strona rysuje animacje; granica leży w środku ciszy, więc pauza 20 ms wcześniej to wciąż cisza (zmierzone: pauza 1–21 ms przed granicą zamiast 2–25 ms za nią). Następne zdanie tego samego bloku tylko przejmuje zegar (`start = teraz − (currentTime − od) / prędkość`). `pause()` — przed ciszą, stopem, zdaniem z innego bloku albo bez nagrania; potem `play()` bez przewijania, jeśli element stoi bliżej niż 0,3 s od początku zdania. `currentTime = od` ustawiaj tylko po przeskoku, a po zmianie pliku — dopiero w `loadedmetadata`. Pamiętaj, który blok siedzi w elemencie: teksty pytań i odsłuch w trybie sprawdzania podmieniają `src`.
- **Moment akcji w nagraniu:** co 30 ms porównuj `currentTime` z początkiem słowa ze spisu (w sekundach bloku), z wyprzedzeniem 0,05 s × prędkość, żeby zmiana na ekranie zdążyła razem ze słowem. Zegar lekcji ustawiaj w zdarzeniu `playing` i w każdym obiegu pętli według `currentTime`, a nie w chwili wywołania `play()`, bo dźwięk rusza z opóźnieniem.
- **`play()` zwraca obietnicę:** `AbortError` (zaraz po nim przyszło `pause()` albo nowe `src`) ignoruj; `NotAllowedError` (przeglądarka nie widzi kliknięcia) → pauza i „Kliknij ▶…”; każdy inny błąd albo brak startu w 8 s → to zdanie mówi synteza.
- **Pauza i start z zewnątrz:** element audio staje albo rusza także bez odtwarzacza — przycisk na słuchawkach, klawisz multimediów, sterowanie Chrome albo systemu, telefon, inna aplikacja zabiera dźwięk. Odtwarzacz musi to zauważyć, inaczej lekcja zostaje w stanie „gra” nad ciszą (8.3):
  - element zatrzymuj zawsze jedną funkcją, która najpierw kasuje flagę „ma grać”; flagę ustawia tylko start nagrania zdania;
  - zdarzenie `pause` przy ustawionej fladze, gdy plik się nie skończył (`ended`), to pauza z zewnątrz → pauza lekcji. To samo sprawdza pętla co 30 ms, na wypadek gdyby zdarzenie nie przyszło. Zdarzenia przychodzą z opóźnieniem, więc w obsłudze patrz na stan elementu w tej chwili (`paused`), a nie na to, co go wywołało;
  - zdarzenie `play`, gdy w elemencie siedzi blok lekcji, a flaga jest skasowana: w pauzie → wznowienie lekcji, na stopie i na końcu → `pause()`. Teksty pytań i odsłuch w trybie sprawdzania odróżnisz po tym, że w elemencie nie ma bloku;
  - Media Session: `setActionHandler` dla `play`, `pause`, `seekbackward`, `seekforward` i `seekto` (bez nich Chrome sam zatrzymuje i wznawia element); `metadata` z tytułem lekcji; `playbackState` według stanu lekcji — także `playing` w ciszy między zdaniami, gdy element stoi, bo inaczej klawisz pauzy wyśle „odtwórz”; `setPositionState` w czasie lekcji, poprawiany po pauzie, przeskoku i zmianie prędkości;
  - wznowienie nagrania, którego nie da się już wznowić (zdanie się skończyło, w elemencie siedzi coś innego), zaczyna zdanie od nowa, zamiast zostawić ❚❚ nad ciszą.
- **Prędkość w trakcie nagrania:** zmień `playbackRate` i `defaultPlaybackRate` w miejscu, przestaw zegar według `currentTime` i skasuj timer końca zdania (policzy się od nowa przy nowej prędkości). Bez `pause()` i `play()` — wtedy suwak można przeciągać w trakcie mowy bez przerw w dźwięku.
- **Pauza tuż przy końcu zdania:** pauza w przerwie po zdaniu (synteza) nie może powtórzyć tego zdania — odtwarzacz pamięta, które zdanie właśnie skończył. Koniec zdania nagrania, który przyjdzie tuż po pauzie (pętla albo `ended`), tylko domyka zdanie (wykonuje jego pozostałe akcje) i nie planuje następnego — to ruszy dopiero po wznowieniu.
- **Karta w tle:** Chrome nie zaczyna odtwarzania w karcie w tle i spowalnia jej timery — odtwarzacz i tak pauzuje na `visibilitychange`. Test automatyczny w ukrytym podglądzie: przechwyć `visibilitychange` w fazie capture (`stopImmediatePropagation`) i ścisz nagrania do 0,001 zamiast wyciszać — karta, która gra dźwięk, nie jest spowalniana. Pauzę z zewnątrz symuluje `pause()` wywołane prosto na elemencie audio (z pominięciem odtwarzacza), a przyciski multimediów — obsługa przechwycona z `navigator.mediaSession.setActionHandler` przed startem lekcji.
- **Podświetlenia** rysuj w osobnej warstwie nad stroną: prostokąty z `Range.getClientRects()` dla linii i fragmentów, obrys elementu dla całych bloków. Pozycję licz względem zmierzonego początku warstwy (`getBoundingClientRect()` warstwy), a nie zakładanego (0,0) dokumentu. Poza przyciskami przy Mapie lekcji, dodawaniem klas i otwieraniem `<details>` nie zmieniaj DOM-u strony — jej skrypty (ćwiczenia, filmy) muszą działać dalej.
- **Klasy odtwarzacza tylko z przedrostkiem `lk-`.** Strony mają własne ogólne klasy (`.ramka`, `.pod`, `.ok`, `.zle`, `.blad`, `.akt`, `.nowe`, `.kursor`…), a ich reguły trafiają też w elementy odtwarzacza. Tak właśnie podświetlenie w stylu „ramka” dostawało `margin: 22px 0`, `max-width: 820px` i tło strony — było za nisko, ucięte i zasłaniało tekst. Geometrię warstwy (`margin`, `max-width`, `transform`) dodatkowo zabezpiecza `!important`.
- **Cel się rusza:** odpowiedzi się rozwijają, czcionki i obrazki doładowują, sąsiednie elementy wjeżdżają. Po każdej zmianie podświetleń mierz cel w każdej klatce przez ok. 1,6 s, a potem także po zdarzeniach `transitionrun`, `transitionend`, `animationend`, `toggle` i `load`, po zmianie rozmiaru `<body>` i co 0,3 s. Nowy zestaw podświetleń przechodzi na miejsce płynnie (0,3 s), ale tylko w pobliżu (do 160 px w pionie i 320 px w poziomie) — przy dalszym skoku ramka staje od razu na celu, zamiast przelatywać nad tekstem. Ten sam zestaw za ruszającym się celem idzie bez opóźnienia. Ramka pojawia się samym rozjaśnieniem, bez skalowania.
- **Dymek** stawiaj tak, żeby nie zasłaniał tekstu: przy linii kodu — za końcem jej tekstu, jeśli do brzegu ramki jest miejsce; w przeciwnym razie nad celem, a gdy tam nie widać — pod nim.
- **Elementy `.reveal`** są niewidoczne, dopóki nie dostaną klasy `visible`, a strona wsuwa je wtedy z dołu (40 px przez 0,7 s). Cel, jego przodków i ukryte jeszcze `.reveal` w jego środku odsłaniaj przed podświetleniem i **bez wjazdu** (na chwilę `transition: none`) — inaczej ramka i przewijanie liczyłyby się od miejsca o 40 px niższego. Po przeskoku obserwator strony i tak by nie zdążył.
- **Przewijane pojemniki** (`<pre>` z długimi liniami na telefonie, szerokie tabele w `.metody-wrap`): obrysowuj tylko widoczną część celu — przecięcie z obszarem przodków, których `overflow` nie jest `visible` — żeby ramka nie wychodziła poza blok ani poza ekran. Fragment kodu poza widocznym kawałkiem przewiń do widoku (`scrollLeft`), a przy całych liniach wróć do ich początku; reset strony przywraca pierwotne przewinięcie.
- **Stan po przeskoku** = reset + wszystkie akcje przed nowym miejscem zastosowane bez animacji. Dla lekcji z kilkuset krokami to milisekundy, więc nie trzeba niczego zapamiętywać po drodze.
- **Przewijanie do celu:** licz widoczny obszar bez paska odtwarzacza i panelu sceny.
- **Panel sceny na wąskim ekranie** ma najwyżej 42vh — na telefonie 375 × 812 to ok. 300 px treści, a scena kod + pamięć + ekran bywa wyższa. Aktywną linię kodu przewija do widoku `renderuj`, a zmianę każdego elementu — `doWidoku`: na ekranie liczy się ostatni wiersz, w kodzie aktywna (albo zaznaczona) linia, w innych elementach cały element, a gdy jest wyższy od panelu — jego początek. Jeśli zmieszczą się razem, panel pokazuje też aktywną linię kodu albo drugi koniec przelotu. Przewija tylko wtedy, gdy zmiany nie widać, i jeszcze przed przelotami, bo te liczą się od zmierzonych prostokątów; położenia zapamiętane dla FLIP-u przesuwa o tyle samo. Po przeskoku panel pokazuje element zmieniony ostatnio (`Scena.ostatni`). Gdy cała scena się mieści (szeroki ekran), panel stoi. Bez tego wypisy na ekranie i zmiany w pamięci działy się pod krawędzią panelu. Pomiar zdanie po zdaniu na telefonie: while-loop 101 → 36 zmian poza panelem, trzy pierwsze lekcje typy-zmiennych 26 → 12. Zostają zdania, w których zmieniają się dwa elementy, które razem się nie mieszczą: wtedy widać ten zmieniony później.
- **Układ lekcji:** pasek `position: fixed` na całą szerokość ekranu. Na szerokim ekranie (`min-width: 1000px`) scena jest `position: fixed` przy prawej krawędzi (szerokość `clamp(340px, 30vw, 480px)`), a `body` dostaje `padding-right` tej samej szerokości — strona zwęża się obok, zamiast chować się pod panelem. Menu strony (`.navbar`) chowa się przez `transform`. Przejście przez próg szerokości (`matchMedia`) przełącza scenę między „przy krawędzi” a „nad paskiem”.
- **Animacje scen:** elementy z `data-k` płyną na nowe miejsce techniką FLIP (zapamiętaj położenie, przerysuj, odwróć różnicę transformacją, puść przejście) — tak kropki wpadają do grup. Przeloty wartości (`wypisz` + `z`, `kopiuj`, `wczytaj` … `do`, `przemien`) to żeton `position: fixed` lecący między dwoma prostokątami. Przy przeskoku (8.2) wszystko rysuje się od razu w stanie końcowym.
- **Duże liczby:** w `zakres` (i w dużych wartościach `pamiec`) używaj `BigInt`.
- **Wersje formatu:** odtwarzacz obsługuje `lektor/1`. Nowe pola w ramach wersji 1 muszą być opcjonalne, z domyślnym zachowaniem zgodnym z tym dokumentem; zmiana znaczenia istniejącego pola to `lektor/2`.

## 14. Zalecenia dla nowych stron z lektorem

Te zasady obowiązują przy każdej nowej stronie z lektorem AI i przy przeróbkach starych. Wynikają z odsłuchu pierwszej strony (typy zmiennych): osobne nagrania zdań dawały słyszalne przerwy po każdym zdaniu, szum na przejściach i skoki barwy głosu między zdaniami.

**Głos i nagrania**

1. **Model Eleven v4** (`eleven_v4` w `lektor/nagrania/glos.json`), głos „Niemek - Socail Media”, stałe `seed`. Wszystkie strony mówią tym samym głosem, więc nie zmieniaj modelu ani ustawień dla jednej strony. Nie wracaj do `eleven_multilingual_v2`: zostawia szum (ok. −36 dB) ucinany na brzegach nagrań.
2. **Nagrania tylko w blokach**, zawsze przez `node lektor/nagraj.js` — nigdy zdanie po zdaniu ani ręcznie wycięte pliki. Generator sam składa bloki do 1800 znaków, dzieli lekcję tam, gdzie szew najmniej słychać, i stawia granice zdań w ciszy odczytanej z pliku (9.3) — nie poprawiaj ich ręcznie w spisie, bo następne uruchomienie i tak je wyrówna.
3. **Pauz nie robi się w tekście:** v4 pomija znaczniki `<break time="…"/>` (sprawdzone) — przerwę robi tylko `czekaj` w skrypcie.

**Mało przerw**

4. **`czekaj` tylko wtedy, gdy uczeń ma na coś popatrzeć** — krok animacji sceny, wynik na ekranie symulacji, chwila na przeczytanie linijki kodu. Zwykle 0,5–1,5 s; dłużej (do 3 s) tylko z `napis`. Nie stawiaj `czekaj` „dla oddechu” po zdaniu, przed rozdziałem ani po nim — przerwy między zdaniami są już w nagraniu. Na pierwszej stronie wszystkie 55 `czekaj` (łącznie 47 s na 11 lekcji) to czekanie na animację.
5. **Kilka akcji pod rząd nie robi przerwy** — podświetlenia, `sym` i `scena` dzieją się w tej samej chwili. Gdy akcja ma trafić w konkretne słowo, wstaw ją w środek zdania (4.5), zamiast dzielić zdanie i dokładać `czekaj`.
6. **`zatrzymaj` i `pytanie` tam, gdzie uczeń naprawdę ma pomyśleć** — 2–4 na lekcję (pierwsza strona: 32 na 11 lekcji). Stop to najlepsze miejsce na szew między blokami: uczeń i tak klika „Dalej”, więc nic nie słychać.
7. **Bez `tempo` w krokach** — blok nagrania gra jednym tempem i `tempo` go nie zmienia (działa tylko na syntezę). Ważne zdanie podkreśl treścią, podświetleniem albo pytaniem.
8. **Między stopami najwyżej ok. 1800 znaków ciągłej mowy** (ok. 2 minuty). Gdy `--sucho` pokazuje szew `/` albo `!`, wstaw w tym fragmencie pytanie, `zatrzymaj` albo rozdział z animacją — albo skróć tekst. Szwy `‖`, `~` i `§` są w porządku.

**Tekst pod nagranie**

9. Zdania do ok. 150 znaków (10, punkt 2). Zdanie dłuższe niż 180 znaków odtwarzacz tnie w środku, a przeskok o 10 s trafia wtedy w pół zdania.
10. Wymowę kodu ustal **przed** nagraniem: słownik `wymowa` (4.3) i odsłuch w `?lektor=sprawdz`. Późniejsza zmiana słownika to nowe nagranie bloków, w których słowo występuje.
11. Każda poprawka tekstu po nagraniu to nowe nagranie całego bloku (do 1800 znaków, ok. 400 kredytów) — poprawiaj hurtem, a potem nagraj raz.

**Kolejność pracy**

```
1. skrypty lekcji (lektor/skrypty/<strona>/…) i manifest z glos.nagrania
2. ?lektor=sprawdz            → 0 błędów; odsłuch wymowy syntezą, poprawki słownika
3. node lektor/nagraj.js --sucho
                              → bloki i szwy: chcemy ‖ ~ §, bez / i !
4. node lektor/nagraj.js --lekcja=<jedna>
                              → pilot: przesłuchaj całą lekcję z dźwiękiem
5. node lektor/nagraj.js --sprzataj
                              → reszta lekcji
6. ?lektor=sprawdz            → 0 błędów, w każdej lekcji „ruszają i stają w ciszy: N/N” bez ostrzeżeń
7. „czas” lekcji w manifeście → z trybu sprawdzania (zaokrąglony w górę do minuty)
8. podgląd Netlify z dźwiękiem → przejścia między blokami, pytania, ciszy, przeskoki ±10 s,
                              pauza i wznowienie (też przyciskiem na słuchawkach), prędkość suwakiem w trakcie mowy
```

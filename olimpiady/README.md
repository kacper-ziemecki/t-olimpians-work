# Baza wyników z olimpiad

Co jest w bazie:

- Olimpiada Informatyczna (XXVII–XXXIII oraz I etap XXXIV) i OI Juniorów (XIV–XX): miejsca z 1, 2 i 3 etapu,
- Olimpiada Matematyczna (LXX–LXXVII) i OM Juniorów (XIV–XXI oraz I etap XXII): kto przeszedł I etap, finaliści i laureaci,
- InstaLogik (edycje I–VI): finaliści i laureaci.

Z tej bazy odblokowują się odznaki za olimpiady i statystyki „101. miejsce, II etap XXXIII OI” na banerze ucznia.

| Plik | Co to jest |
| --- | --- |
| `zbuduj.js` | pobiera oficjalne listy i składa z nich bazę; sam czyta listy OI i OIJ |
| `inne-listy.js` | czyta listy OM, OMJ i InstaLogiku dla `zbuduj.js` |
| `baza.json` | baza na stronę, **bez nazwisk** |
| `wersja.js` | numer wersji bazy; po jego zmianie konta same odświeżają swoje wyniki |
| `klucz.js` | zamienia imię i nazwisko na klucz w bazie (wspólny dla generatora i strony) |
| `olimp.js` | szukanie osoby i opisy wyników na stronie |

## Gdzie są nazwiska

Pełna baza z nazwiskami leży tylko na komputerze, w folderze `baza-olimpiad/` w głównym folderze projektu:

- `wyniki-oi-oij.csv`: wszystkie wyniki, otwiera się w Excelu,
- `osoby.json`: wyniki pogrupowane po osobach,
- `zrodla/`: pobrane oryginały list.

Git ten folder pomija, bo repozytorium jest publiczne, a wiele osób z list to uczniowie. W `baza.json` zamiast nazwiska
jest skrót SHA-256. Kto zna nazwisko, sprawdzi po nim wyniki (tak samo jak na stronie olimpiady), ale gotowej listy osób w pliku nie ma.

## Jak czytać wyniki

- Na oficjalnych listach I i II etapu są tylko osoby, które przeszły dalej albo dostały wyróżnienie. Miejsc pozostałych tam nie ma.
- Przy równej liczbie punktów wszyscy mają to samo, najwyższe miejsce.
- Część finalistów jest na listach alfabetycznie, bez kolejności. Wtedy miejsce to `0`, a strona pokazuje „finalista”.
- XIV OIJ nie miała III etapu, tytuły przyznano po II.
- W XXXIII OI II etap to lista finalistów (miejsca 1–129), a po niej wyróżnieni (od 130).
- OM i OMJ nie ogłaszają punktów za I etap, tylko listę zakwalifikowanych do II. Strona pokazuje „awans”, a odznaki „I etap OM na maksa” nie da się sprawdzić.
- W OM finalistą jest każdy zakwalifikowany do finału. Laureaci mają stopnie I–IV, a miejsce liczymy z punktów.
- LXXI OM i XV OMJ nie miały finału (pandemia), więc są z nich finaliści, ale nie ma laureatów.
- Wyróżniony w XVI OMJ nie jest na liście finalistów, więc go nie liczymy.
- W InstaLogiku miejsce jest osobne dla każdej klasy. VII edycja (2025/26) nie ogłosiła nazwisk, więc jej w bazie nie ma.

## Imiennicy

Starty łączymy w jedną osobę po nazwisku, roczniku i województwie. Przy popularnych nazwiskach bez wspólnego województwa startów nie łączymy:
lepiej, żeby ktoś zobaczył dwie osoby do wyboru, niż dostał cudzą odznakę.

## Nowa edycja

1. OI i OIJ: dopisz wiersz w `LISTY` w `zbuduj.js`. OM, OMJ i InstaLogik: dopisz numer edycji na początku `inne-listy.js`.
2. Uruchom w Git Bashu (potrzebny `pdftotext`), z folderu projektu:

   ```
   node olimpiady/zbuduj.js
   ```

   W worktree podaj jeszcze ścieżkę do folderu z nazwiskami. `--od-nowa` pobiera wszystkie listy jeszcze raz.
3. Sprawdź wypisane podsumowanie i zatwierdź `baza.json` razem z `wersja.js`.

## Format `baza.json`

`osoby[skrót] = [{ woj, w: [[olimpiada, edycja, etap, miejsce, punkty, tytuł, maks]] }]`. Kilka pozycji pod jednym skrótem to imiennicy.
Olimpiada: `oi`, `oij`, `om`, `omj`, `il`. Tytuł: `L1`–`L4` laureat, `FW` finalista z wyróżnieniem, `F` finalista.

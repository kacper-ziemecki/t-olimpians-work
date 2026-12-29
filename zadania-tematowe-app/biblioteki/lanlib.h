// lanlib.h: biblioteka do zadania „Świąteczny łańcuch”.
// Dane do testów u siebie (standardowe wejście): n i q (długość napisu i limit zapytań), a w drugim wierszu ukryty napis.
#include <cstdio>
#include <cstdlib>
#include <string>
#include <vector>

namespace tol_lancuch {
    static int n = 0, limit = 0, zadane = 0;
    static std::string ukryty;

    static void koniec(const char* tekst) {
        std::printf("%s\n", tekst);
        std::fflush(stdout);
        std::_Exit(0);
    }
    struct Straznik {
        ~Straznik() { koniec("ZLE: program skonczyl sie bez wywolania Odpowiedz"); }
    };
    static Straznik straznik;

    static void wczytaj() {
        if (n) return;
        static char bufor[1005];
        if (std::scanf("%d%d%1000s", &n, &limit, bufor) != 3) koniec("ZLE: niepoprawne dane biblioteki");
        ukryty = bufor;
        if ((int)ukryty.size() != n) koniec("ZLE: niepoprawne dane biblioteki");
    }
}

inline int DajN() {
    tol_lancuch::wczytaj();
    return tol_lancuch::n;
}

inline int Zapytaj(const std::vector<int>& indeksy) {
    using namespace tol_lancuch;
    wczytaj();
    if (indeksy.empty() || indeksy.size() > 1000) koniec("ZLE: zapytanie musi miec od 1 do 1000 indeksow");
    if (++zadane > limit) koniec("ZLE: przekroczony limit zapytan");
    // ile[i]: liczba poprawnych fragmentów kończących się na pozycji i; stos trzyma niezamknięte nawiasy
    std::vector<int> ile(indeksy.size() + 1, 0), stos;
    int wynik = 0;
    for (int i = 1; i <= (int)indeksy.size(); i++) {
        int x = indeksy[i - 1];
        if (x < 1 || x > n) koniec("ZLE: indeks spoza napisu");
        if (ukryty[x - 1] == '(') stos.push_back(i);
        else if (!stos.empty()) {
            ile[i] = ile[stos.back() - 1] + 1;
            stos.pop_back();
            wynik += ile[i];
        }
    }
    return wynik;
}

inline void Odpowiedz(const std::string& s) {
    using namespace tol_lancuch;
    wczytaj();
    koniec(s == ukryty ? "OK" : "ZLE: to nie jest ukryty napis");
}

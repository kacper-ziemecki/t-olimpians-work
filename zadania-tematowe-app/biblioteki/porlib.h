// porlib.h: biblioteka do zadania „Świąteczne porządki”.
// Dane do testów u siebie (standardowe wejście): n i m (liczba prezentów i limit zamian), a w drugim wierszu początkowa kolejność.
#include <cstdio>
#include <cstdlib>
#include <utility>
#include <vector>

namespace tol_porzadki {
    static int n = 0, limit = 0, wykonane = 0;
    static long long inwersje = 0;
    static bool gotowe = false;
    static std::vector<int> p;

    static void koniec(const char* tekst) {
        std::printf("%s\n", tekst);
        std::fflush(stdout);
        std::_Exit(0);
    }
    struct Straznik {
        ~Straznik() { koniec(gotowe ? "OK" : "ZLE: program skonczyl sie, zanim liczba inwersji spadla do zera"); }
    };
    static Straznik straznik;

    static void wczytaj() {
        if (n) return;
        if (std::scanf("%d%d", &n, &limit) != 2 || n < 1) koniec("ZLE: niepoprawne dane biblioteki");
        p.assign(n + 1, 0);
        for (int i = 1; i <= n; i++) if (std::scanf("%d", &p[i]) != 1) koniec("ZLE: niepoprawne dane biblioteki");
        for (int i = 1; i <= n; i++) {
            int wieksze = 0;
            for (int j = 1; j < i; j++) wieksze += p[j] > p[i];
            inwersje += wieksze;
        }
    }
}

inline int DajN() {
    tol_porzadki::wczytaj();
    return tol_porzadki::n;
}

inline int Zamiana(int a, int b) {
    using namespace tol_porzadki;
    wczytaj();
    if (gotowe) koniec("ZLE: zamiana po uporzadkowaniu prezentow");
    if (a < 1 || a > n || b < 1 || b > n) koniec("ZLE: pozycja spoza polki");
    if (++wykonane > limit) koniec("ZLE: przekroczony limit zamian");
    if (a > b) std::swap(a, b);
    if (a != b) {
        const int x = p[a], y = p[b], lo = x < y ? x : y, hi = x < y ? y : x;
        int miedzy = 0;
        for (int i = a + 1; i < b; i++) miedzy += (p[i] > lo) & (p[i] < hi);
        inwersje += (x < y ? 1 : -1) * (2LL * miedzy + 1);
        std::swap(p[a], p[b]);
    }
    gotowe = inwersje == 0;
    return (int)inwersje;
}

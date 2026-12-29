// trelib.h: biblioteka do zadania „Prezent na choince”.
// Dane do testów u siebie (standardowe wejście): N, potem N - 1 rodziców wierzchołków 2, 3, ..., N, potem wierzchołek z prezentem.
#include <cstdio>
#include <cstdlib>
#include <vector>

namespace tol_choinka {
    static const int LIMIT = 35;
    static int n = 0, prezent = 0, zadane = 0;
    static std::vector<int> rodzic;          // rodzic[i]: rodzic wierzchołka i + 2
    static std::vector<char> nadPrezentem;   // przodkowie prezentu razem z nim samym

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
        if (std::scanf("%d", &n) != 1 || n < 1) koniec("ZLE: niepoprawne dane biblioteki");
        rodzic.assign(n - 1, 0);
        for (int i = 0; i + 1 < n; i++)
            if (std::scanf("%d", &rodzic[i]) != 1 || rodzic[i] < 1 || rodzic[i] > i + 1) koniec("ZLE: niepoprawne dane biblioteki");
        if (std::scanf("%d", &prezent) != 1 || prezent < 1 || prezent > n) koniec("ZLE: niepoprawne dane biblioteki");
        nadPrezentem.assign(n + 1, 0);
        for (int v = prezent; v != 1; v = rodzic[v - 2]) nadPrezentem[v] = 1;
        nadPrezentem[1] = 1;
    }
}

inline int DajN() {
    tol_choinka::wczytaj();
    return tol_choinka::n;
}

inline std::vector<int> DajRodzicow() {
    tol_choinka::wczytaj();
    return tol_choinka::rodzic;
}

inline int Zapytaj(int x) {
    using namespace tol_choinka;
    wczytaj();
    if (x < 1 || x > n) koniec("ZLE: nie ma takiego wierzcholka");
    if (++zadane > LIMIT) koniec("ZLE: przekroczony limit 35 zapytan");
    return nadPrezentem[x];
}

inline void Odpowiedz(int x) {
    using namespace tol_choinka;
    wczytaj();
    koniec(x == prezent ? "OK" : "ZLE: prezent jest gdzie indziej");
}

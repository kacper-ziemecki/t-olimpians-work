// cliclib.h: biblioteka do zadania „Licytacja”. Gra jako Bajtazar przeciwko Twojemu programowi.
// Dane do testów u siebie (standardowe wejście): n oraz z, czyli sposób gry Bajtazara, gdy nie ma on dobrego ruchu
// (0: po kolei pas, podwojenie, potrojenie; liczba dodatnia: ziarno ruchów losowych).
#include <cstdio>
#include <cstdlib>

namespace tol_licytacja {
    static const int N = 30000, A = 17, B = 12;
    static int n, stos, a, b, tura = -1, licznik;
    static unsigned ziarno;
    static bool wygrywa[N + 1][A][B];

    static void koniec(const char* tekst) {
        std::printf("%s\n", tekst);
        std::fflush(stdout);
        std::_Exit(0);
    }
    struct Straznik {
        ~Straznik() { koniec("ZLE: program skonczyl sie przed koncem gry"); }
    };
    static Straznik straznik;

    static long long stawka(int x, int y) {
        long long s = 1;
        while (x-- > 0) s *= 2;
        while (y-- > 0) s *= 3;
        return s;
    }
    static int dobryRuch(int p, int x, int y) {
        long long s = stawka(x, y);
        if (p + s >= n) return 0;
        if (!wygrywa[p + s][0][0]) return 1;
        if (!wygrywa[p][x + 1][y]) return 2;
        if (!wygrywa[p][x][y + 1]) return 3;
        return 0;
    }
    static void przygotuj() {
        for (int p = n - 1; p >= 0; p--)
            for (int x = A - 2; x >= 0; x--)
                for (int y = B - 2; y >= 0; y--) wygrywa[p][x][y] = dobryRuch(p, x, y) != 0;
    }
    static void ruch(int x) {
        if (x == 1) {
            stos += (int)stawka(a, b);
            a = b = 0;
        } else if (x == 2) a++;
        else b++;
    }
}

inline int inicjuj() {
    using namespace tol_licytacja;
    if (tura != -1) koniec("ZLE: funkcja inicjuj zostala wywolana drugi raz");
    int z = 0;
    if (std::scanf("%d%d", &n, &z) < 1 || n < 1 || n > N) koniec("ZLE: niepoprawne dane biblioteki");
    ziarno = (unsigned)z;
    tura = 0;
    przygotuj();
    return n;
}

inline void alojzy(int x) {
    using namespace tol_licytacja;
    if (tura != 0) koniec("ZLE: teraz nie jest ruch Alojzego");
    if (x < 1 || x > 3) koniec("ZLE: nie ma takiego ruchu");
    if (stos + stawka(a, b) >= n) koniec(x == 1 ? "ZLE: Alojzy przepelnil stos i przegral" : "ZLE: w tej sytuacji mozna tylko spasowac");
    ruch(x);
    tura = 1;
}

inline int bajtazar() {
    using namespace tol_licytacja;
    if (tura != 1) koniec("ZLE: teraz nie jest ruch Bajtazara");
    if (stos + stawka(a, b) >= n) koniec("OK");      // Bajtazar musi spasować i przegrywa
    int x = dobryRuch(stos, a, b);
    if (x == 0) {
        if (ziarno == 0) x = licznik++ % 3 + 1;
        else {
            ziarno = ziarno * 1103515245u + 12345u;
            x = (int)((ziarno >> 16) % 3) + 1;
            if (ziarno == 0) ziarno = 1;
        }
    }
    ruch(x);
    tura = 0;
    return x;
}

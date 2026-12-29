// zly.h — biblioteka zadania „Zły 176782206” do testów na T-Olimpians i u siebie.
// Czyta ze standardowego wejścia trzy liczby: K p M. Na końcu wypisuje OK albo „ZLE: powód” i kończy program.
// Własne komunikaty wypisuj na cerr, bo standardowe wyjście należy do biblioteki.
#ifndef TOL_ZLY_H
#define TOL_ZLY_H
#include <cstdio>
#include <cstdlib>
#include <string>
#include <utility>

namespace tol_zly {
    int K = 0, zadane = 0;
    long long p = 0, M = 0;
    bool zaczete = false, koniec = false;

    void zakoncz(const char* tekst) {
        koniec = true;
        std::printf("%s\n", tekst);
        std::fflush(stdout);
        std::exit(0);
    }
    struct Straznik {
        ~Straznik() {
            if (!koniec) {
                std::printf("ZLE: program zakonczyl sie, zanim znalazl kolizje\n");
                std::fflush(stdout);
            }
        }
    } straznik;

    bool poprawny(const std::string& s) {
        if (s.empty() || s.size() > 10) return false;
        for (char c : s) if (c < 'a' || c > 'z') return false;
        return true;
    }
    long long hasz(const std::string& s) {
        long long h = 0;
        for (char c : s) h = (h * p + (c - 'a' + 1)) % M;
        return h;
    }
}

int init() {
    using namespace tol_zly;
    if (zaczete) zakoncz("ZLE: init() wywolane drugi raz");
    zaczete = true;
    if (std::scanf("%d %lld %lld", &K, &p, &M) != 3) zakoncz("ZLE: na wejsciu powinny byc liczby K p M");
    return K;
}

std::pair<int, int> Test(std::string A, std::string B) {
    using namespace tol_zly;
    if (!zaczete) zakoncz("ZLE: najpierw wywolaj init()");
    if (!poprawny(A) || !poprawny(B)) zakoncz("ZLE: napis musi miec od 1 do 10 malych liter");
    if (A == B) zakoncz("ZLE: napisy musza byc rozne");
    long long a = hasz(A), b = hasz(B);
    if (a == b) zakoncz(A.size() == B.size() ? "OK" : "ZLE: hasze sa rowne, ale napisy maja rozne dlugosci");
    if (++zadane == K) zakoncz("ZLE: wykorzystano wszystkie zapytania");
    return {(int)a, (int)b};
}
#endif

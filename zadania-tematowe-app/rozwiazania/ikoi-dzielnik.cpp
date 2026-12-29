// Największa krotność k to największy wykładnik w rozkładzie N; gdy ma go c liczb pierwszych, odpowiedzią jest 2^c - 1.
// Czynniki do 10^6 usuwamy dzieleniem, a z reszt p, p^2 i p*q dzielniki poznajemy testem pierwszości, pierwiastkiem i NWD z innymi resztami.
#include <bits/stdc++.h>
using namespace std;

typedef unsigned long long ull;

// a · b mod m bez liczb 128-bitowych (nie każdy kompilator je ma)
ull mnoz(ull a, ull b, ull m) {
    long long r = a * b - m * (ull)(1.0L / m * a * b);
    return r < 0 ? r + m : r >= (long long)m ? r - m : r;
}

// test Millera-Rabina
bool pierwsza(ull n) {
    ull d = n - 1;
    int s = 0;
    while (d % 2 == 0) d /= 2, s++;
    for (ull a : {2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37}) {
        ull x = 1, b = a;
        for (ull e = d; e; e /= 2, b = mnoz(b, b, n)) if (e & 1) x = mnoz(x, b, n);
        bool dobrze = x == 1 || x == n - 1;
        for (int i = 1; i < s && !dobrze; i++) x = mnoz(x, x, n), dobrze = x == n - 1;
        if (!dobrze) return false;
    }
    return true;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<ull> a(n);
    for (auto& x : a) cin >> x;

    const int M = 1000000;
    vector<int> wykladniki;                // wykładniki kolejnych liczb pierwszych w rozkładzie N
    int dwojki = 0;
    for (auto& x : a) while (x % 2 == 0) x /= 2, dwojki++;
    wykladniki.push_back(dwojki);
    vector<bool> zlozona(M + 1);
    for (int p = 3; p <= M; p += 2) {
        if (zlozona[p]) continue;
        for (long long j = (long long)p * p; j <= M; j += 2 * p) zlozona[j] = true;
        // szybkie dzielenie: x jest podzielne przez p, gdy x * p^(-1) mod 2^64 <= (2^64 - 1) / p, i jest to od razu iloraz
        ull odwr = p, granica = ~0ULL / p;
        for (int i = 0; i < 5; i++) odwr *= 2 - p * odwr;
        int c = 0;
        for (auto& x : a) while (x * odwr <= granica) x *= odwr, c++;
        wykladniki.push_back(c);
    }

    map<ull, int> duze, iloczyny;          // liczby pierwsze powyżej 10^6 i jeszcze nierozłożone p * q
    for (ull x : a) {
        if (x == 1) continue;
        ull s = llroundl(sqrtl((long double)x));
        if (s * s == x) duze[s] += 2;
        else if (pierwsza(x)) duze[x]++;
        else iloczyny[x]++;
    }
    vector<ull> reszty;
    for (auto [x, ile] : duze) reszty.push_back(x);
    for (auto [x, ile] : iloczyny) reszty.push_back(x);
    for (auto [x, ile] : iloczyny) {
        ull g = 1;
        for (ull y : reszty) if (y != x && g == 1) g = __gcd(x, y);
        if (g > 1) duze[g] += ile, duze[x / g] += ile;
        else {                             // p i q są tylko w kopiach tej samej liczby
            wykladniki.push_back(ile);
            wykladniki.push_back(ile);
        }
    }
    for (auto [x, ile] : duze) wykladniki.push_back(ile);

    int k = *max_element(wykladniki.begin(), wykladniki.end());
    int c = count(wykladniki.begin(), wykladniki.end(), k);

    // 2^c - 1 zapisane cyframi od końca; potęga dwójki nie kończy się zerem, więc odejmujemy od ostatniej cyfry
    vector<int> cyfry = {1};
    while (c--) {
        int dalej = 0;
        for (int& x : cyfry) {
            x = 2 * x + dalej;
            dalej = x / 10;
            x %= 10;
        }
        if (dalej) cyfry.push_back(dalej);
    }
    cyfry[0]--;

    cout << k << "\n";
    for (int i = (int)cyfry.size() - 1; i >= 0; i--) cout << cyfry[i];
    cout << "\n";
    return 0;
}

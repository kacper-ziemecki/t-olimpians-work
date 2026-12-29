// Z piętra x da się przejechać na y wtedy i tylko wtedy, gdy NWD(x, y) > 1.
// Najdłuższy ciąg trzymamy osobno dla każdego dzielnika pierwszego. Liczbę ciągów z piętrami mającymi wspólny
// dzielnik z x dostajemy z zasady włączeń i wyłączeń po iloczynach różnych dzielników pierwszych x.
#include <bits/stdc++.h>
using namespace std;

const int M = 1000000;
const int MOD = 86769420;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    vector<int> dzielnik(M + 1, 0);                 // najmniejszy dzielnik pierwszy
    for (int i = 2; i <= M; i++)
        if (!dzielnik[i])
            for (int j = i; j <= M; j += i) if (!dzielnik[j]) dzielnik[j] = i;

    int n;
    cin >> n;
    vector<int> dl(M + 1, 0);                       // dl[p] = najdłuższy ciąg kończący się piętrem podzielnym przez p
    vector<int> suma(M + 1, 0);                     // suma[d] = liczba ciągów kończących się piętrem podzielnym przez d
    int najdluzszy = 0;
    long long wszystkie = 0;
    int ilo[128], znak[128];
    while (n--) {
        int a;
        cin >> a;
        int ile = 1, dlugosc = 0;
        ilo[0] = 1, znak[0] = -1;
        vector<int> pierwsze;
        for (int x = a; x > 1;) {
            int p = dzielnik[x];
            while (x % p == 0) x /= p;
            pierwsze.push_back(p);
            dlugosc = max(dlugosc, dl[p]);
            for (int i = 0; i < ile; i++) ilo[ile + i] = ilo[i] * p, znak[ile + i] = -znak[i];
            ile *= 2;
        }
        dlugosc++;
        long long c = 1;
        for (int i = 1; i < ile; i++) c += znak[i] * suma[ilo[i]];
        c = (c % MOD + MOD) % MOD;
        for (int i = 1; i < ile; i++) {
            int &s = suma[ilo[i]];
            s += c;
            if (s >= MOD) s -= MOD;
        }
        for (int p : pierwsze) dl[p] = max(dl[p], dlugosc);
        najdluzszy = max(najdluzszy, dlugosc);
        wszystkie += c;
    }
    cout << najdluzszy << " " << wszystkie % MOD << "\n";
}

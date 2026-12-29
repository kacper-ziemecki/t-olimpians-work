// Najlepsza cena jest zawsze równa kwocie jednego z klientów. Zliczamy klientów według kwot
// i idziemy z ceną od najwyższej, pamiętając, ilu klientów już na nią stać.
#include <bits/stdc++.h>
using namespace std;

const int MAKS = 1000000;
int ile[MAKS + 1];

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    long long s, k;
    int n;
    cin >> s >> k >> n;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        ile[x]++;
    }

    long long chetni = 0, wynik = 0;
    for (long long cena = MAKS; cena > k; cena--) {
        chetni += ile[cena];
        wynik = max(wynik, (cena - k) * min(s, chetni));
    }
    cout << wynik << "\n";
    return 0;
}

// Puste pola dzielą pionki na stosy, a ruch przerzuca część stosu nad następne puste pole: to Nim na schodach.
// Gdy tuż przed polem m stoi stos, wygrywa każdy ruch z niego; inaczej liczy się xor stosów o numerach 2, 4, ...
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m, n;
    cin >> m >> n;
    vector<int> t(n);
    for (int &x : t) cin >> x;

    // niepuste stosy od prawej: (numer, wielkość); numer = liczba pustych pól po prawej, bez pola m
    vector<pair<int, int>> stosy;
    for (int i = n - 1, j; i >= 0; i = j - 1) {
        j = i;
        while (j > 0 && t[j - 1] == t[j] - 1) j--;
        stosy.push_back({m - t[i] - (n - 1 - i) - 1, i - j + 1});
    }
    if (stosy[0].first == 0) {
        cout << stosy[0].second << "\n";
        return 0;
    }

    int x = 0, wynik = 0;
    for (auto [nr, c] : stosy) if (nr % 2 == 0) x ^= c;
    for (int i = 0; i < (int)stosy.size() && x; i++) {
        auto [nr, c] = stosy[i];
        if (nr % 2 == 0) {
            wynik += (c ^ x) < c;                            // zabieramy ze stosu parzystego
        } else if (nr > 1) {                                 // dokładamy do parzystego stosu obok
            int b = i > 0 && stosy[i - 1].first == nr - 1 ? stosy[i - 1].second : 0;
            wynik += (b ^ x) > b && (b ^ x) - b <= c;
        }
    }
    cout << wynik << "\n";
    return 0;
}

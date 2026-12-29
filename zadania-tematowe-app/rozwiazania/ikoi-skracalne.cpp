// Skracalna liczba pierwsza powstaje z krótszej skracalnej przez dopisanie cyfry.
// Budujemy je wszystkie, zaczynając od 2, 3, 5 i 7: jest ich bardzo mało (83).
#include <bits/stdc++.h>
using namespace std;

bool pierwsza(long long x) {
    for (long long d = 2; d * d <= x; d++) if (x % d == 0) return false;
    return x > 1;
}

int main() {
    long long a, b;
    cin >> a >> b;

    vector<long long> skracalne = {2, 3, 5, 7};
    for (size_t i = 0; i < skracalne.size(); i++)
        for (int c = 1; c <= 9; c += 2) {
            long long x = skracalne[i] * 10 + c;
            if (pierwsza(x)) skracalne.push_back(x);
        }

    int wynik = 0;
    for (long long x : skracalne) if (a <= x && x <= b) wynik++;
    cout << wynik << "\n";
    return 0;
}

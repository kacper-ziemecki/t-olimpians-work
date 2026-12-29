// Plany obsługujemy w kolejności chwili m, a przedmioty dodajemy, gdy zostaną przyniesione.
// Plecak: naj[k] = najpóźniejsza chwila, do której da się mieć zestaw o wartości k bez odbioru.
#include <bits/stdc++.h>
using namespace std;

const int K = 100000;
int naj[K + 1];

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, p;
    cin >> n;
    vector<array<int, 3>> rzecz(n);                    // {a, b, c}
    for (auto &[a, b, c] : rzecz) cin >> c >> a >> b;
    sort(rzecz.begin(), rzecz.end());

    cin >> p;
    vector<array<int, 4>> plan(p);                     // {m, k, s, numer}
    for (int i = 0; i < p; i++) {
        cin >> plan[i][0] >> plan[i][1] >> plan[i][2];
        plan[i][3] = i;
    }
    sort(plan.begin(), plan.end());

    vector<char> da(p);
    naj[0] = INT_MAX;
    int i = 0;
    for (auto [m, k, s, nr] : plan) {
        for (; i < n && rzecz[i][0] <= m; i++) {
            int b = rzecz[i][1], c = rzecz[i][2];
            for (int j = K; j >= c; j--) naj[j] = max(naj[j], min(naj[j - c], b));
        }
        da[nr] = naj[k] > m + s;                       // zabrane rzeczy same odpadają: mają małe b
    }
    for (char x : da) cout << (x ? "TAK\n" : "NIE\n");
    return 0;
}

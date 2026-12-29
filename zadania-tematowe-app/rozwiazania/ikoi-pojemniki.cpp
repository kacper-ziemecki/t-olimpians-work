// Gdy suma mieści się w pojemnikach, zawsze się da: do porcji mniejszej niż k dolewamy tyle z porcji
// co najmniej k, żeby pojemnik był pełny. Ubywa jeden pojemnik i jedna substancja, więc rozumowanie się powtarza.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    long long k;
    cin >> n >> k;
    vector<long long> a(n + 1);
    long long suma = 0;
    vector<int> male, duze;                // numery substancji: mniej niż k / co najmniej k
    for (int i = 1; i <= n; i++) {
        cin >> a[i];
        suma += a[i];
        (a[i] < k ? male : duze).push_back(i);
    }
    if (suma > n * k) {
        cout << "NIE\n";
        return 0;
    }

    string wy = "TAK\n";
    for (int pojemnik = 0; pojemnik < n; pojemnik++) {
        if (duze.empty() || male.empty()) {
            // same małe albo same równe k: każda ma własny pojemnik
            vector<int>& z = male.empty() ? duze : male;
            int i = z.back();
            z.pop_back();
            wy += "1 " + to_string(i) + " " + to_string(a[i]) + "\n";
            continue;
        }
        int m = male.back(), d = duze.back();
        male.pop_back();
        long long dolej = k - a[m];
        wy += "2 " + to_string(m) + " " + to_string(a[m]) + " " + to_string(d) + " " + to_string(dolej) + "\n";
        a[d] -= dolej;
        if (a[d] < k) {
            duze.pop_back();
            male.push_back(d);
        }
    }
    cout << wy;
    return 0;
}

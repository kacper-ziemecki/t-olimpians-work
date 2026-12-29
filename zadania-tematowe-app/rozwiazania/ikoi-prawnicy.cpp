// Spotkanie zaczyna się w chwili a któregoś z wybranych. Przeglądamy prawników rosnąco po a
// i w kopcu trzymamy k największych końców b; najmniejszy z nich wyznacza koniec spotkania.
#include <bits/stdc++.h>
using namespace std;

int wczytaj() {
    int c = getchar_unlocked(), x = 0;
    while (c < '0') c = getchar_unlocked();
    while (c >= '0') x = x * 10 + c - '0', c = getchar_unlocked();
    return x;
}

int main() {
    int n = wczytaj(), k = wczytaj();
    vector<pair<int, int>> p(n);
    for (auto &[a, b] : p) a = wczytaj(), b = wczytaj();

    vector<pair<int, int>> s = p;
    sort(s.begin(), s.end());

    int od = 0, doo = 0;                               // najlepsze spotkanie
    priority_queue<int, vector<int>, greater<int>> kopiec;
    for (auto [a, b] : s) {
        kopiec.push(b);
        if ((int)kopiec.size() > k) kopiec.pop();
        if ((int)kopiec.size() == k && kopiec.top() - a > doo - od) od = a, doo = kopiec.top();
    }

    string wynik = to_string(doo - od) + "\n";
    for (int i = 0; i < n && k > 0; i++) {
        if (p[i].first <= od && p[i].second >= doo) {
            k--;
            wynik += to_string(i + 1) + (k ? " " : "\n");
        }
    }
    cout << wynik;
    return 0;
}

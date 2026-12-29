// Wzorce mają mało różnych długości (O(sqrt) z sumy), więc wszystkich wystąpień w s jest O(|s| * sqrt).
// Znajduje je automat Aho-Corasick, a wynik to najmniejszy odstęp między i-tym a (i+k-1)-tym wystąpieniem plus |m|.
#include <bits/stdc++.h>
using namespace std;

const int MX = 100005;
int nast[MX][26], link_[MX], slownikowy[MX];     // slownikowy: najbliższy wzorzec na drodze linków
int ktory[MX];                                   // numer wzorca kończącego się w węźle albo -1

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s, m;
    int n, ile = 1;
    cin >> s >> n;
    fill(ktory, ktory + MX, -1);
    vector<int> k(n), dl(n);
    for (int i = 0; i < n; i++) {
        cin >> k[i] >> m;
        dl[i] = m.size();
        int v = 0;
        for (char c : m) {
            int &u = nast[v][c - 'a'];
            if (!u) u = ile++;
            v = u;
        }
        ktory[v] = i;
    }

    queue<int> q;
    for (int u : nast[0]) if (u) q.push(u);
    while (!q.empty()) {
        int v = q.front();
        q.pop();
        slownikowy[v] = ktory[link_[v]] >= 0 ? link_[v] : slownikowy[link_[v]];
        for (int c = 0; c < 26; c++) {
            int &u = nast[v][c], zLinku = nast[link_[v]][c];
            if (u) link_[u] = zLinku, q.push(u);
            else u = zLinku;
        }
    }

    // dwa przejścia: najpierw liczba wystąpień, potem pozycje w jednej wspólnej tablicy
    auto przejdz = [&](auto &&znaleziony) {
        int v = 0;
        for (int i = 0; i < (int)s.size(); i++) {
            v = nast[v][s[i] - 'a'];
            for (int u = ktory[v] >= 0 ? v : slownikowy[v]; u; u = slownikowy[u]) znaleziony(ktory[u], i);
        }
    };
    vector<int> pocz(n + 1, 0);
    przejdz([&](int w, int) { pocz[w + 1]++; });
    for (int i = 0; i < n; i++) pocz[i + 1] += pocz[i];
    vector<int> poz(pocz[n]), wolne(pocz.begin(), pocz.end() - 1);
    przejdz([&](int w, int i) { poz[wolne[w]++] = i; });

    for (int i = 0; i < n; i++) {
        int naj = INT_MAX;
        for (int j = pocz[i]; j + k[i] - 1 < pocz[i + 1]; j++) naj = min(naj, poz[j + k[i] - 1] - poz[j]);
        cout << (naj == INT_MAX ? -1 : naj + dl[i]) << "\n";
    }
    return 0;
}

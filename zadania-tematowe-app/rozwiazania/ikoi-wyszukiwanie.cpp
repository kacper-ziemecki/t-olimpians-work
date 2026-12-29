// Automat Aho-Corasick: każdy właściwy fragment napisu z węzła v mieści się w napisie rodzica albo linku v.
// naj[v] = najdłuższy łańcuch z fragmentów napisu v = max(naj[rodzic], naj[link]) + liczba kopii napisu v.
#include <bits/stdc++.h>
using namespace std;

const int MX = 500005;
int nast[MX][26], link_[MX], kopie[MX], naj[MX];

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, ile = 1;
    cin >> n;
    string s;
    while (n--) {
        cin >> s;
        int v = 0;
        for (char c : s) {
            int &u = nast[v][c - 'a'];
            if (!u) u = ile++;
            v = u;
        }
        kopie[v]++;
    }

    int wynik = 0;
    queue<int> q;
    q.push(0);
    while (!q.empty()) {
        int v = q.front();
        q.pop();
        for (int c = 0; c < 26; c++) {
            int &u = nast[v][c];
            int zLinku = v ? nast[link_[v]][c] : 0;
            if (!u) {
                u = zLinku;
                continue;
            }
            link_[u] = zLinku;
            naj[u] = max(naj[v], naj[zLinku]) + kopie[u];
            wynik = max(wynik, naj[u]);
            q.push(u);
        }
    }
    cout << wynik << "\n";
    return 0;
}

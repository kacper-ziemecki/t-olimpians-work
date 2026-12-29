// Automat Aho-Corasick ze stanami, w których kończy się kod wirusa, oznaczonymi jako złe.
// Nieskończony bezpieczny ciąg istnieje, gdy z korzenia da się dojść do cyklu, omijając złe stany.
#include <bits/stdc++.h>
using namespace std;

const int N = 30005;
int nast[N][2], link_[N], ile = 1;
bool zly[N];
char stan[N];     // 0 nieodwiedzony, 1 na ścieżce DFS, 2 skończony

bool cykl(int v) {
    stan[v] = 1;
    for (int u : nast[v]) {
        if (zly[u] || stan[u] == 2) continue;
        if (stan[u] == 1 || cykl(u)) return true;
    }
    stan[v] = 2;
    return false;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    string s;
    while (n--) {
        cin >> s;
        int v = 0;
        for (char c : s) {
            int &u = nast[v][c - '0'];
            if (!u) u = ile++;
            v = u;
        }
        zly[v] = true;
    }

    queue<int> q;
    for (int u : nast[0]) if (u) q.push(u);
    while (!q.empty()) {
        int v = q.front();
        q.pop();
        if (zly[link_[v]]) zly[v] = true;
        for (int c = 0; c < 2; c++) {
            int &u = nast[v][c], zLinku = nast[link_[v]][c];
            if (u) link_[u] = zLinku, q.push(u);
            else u = zLinku;
        }
    }
    cout << (cykl(0) ? "TAK" : "NIE") << "\n";
    return 0;
}

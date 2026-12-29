// Układamy kolejność od końca: na ostatnim wolnym miejscu stawiamy kurs o największym numerze
// spośród tych, na które nie czeka już żaden nieustawiony kurs.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    vector<vector<int>> przed(n + 1);      // przed[b] - kursy wymagane przez b
    vector<int> czeka(n + 1, 0);           // ile nieustawionych kursów wymaga tego kursu
    for (int i = 0; i < m; i++) {
        int a, b;
        cin >> a >> b;
        przed[b].push_back(a);
        czeka[a]++;
    }

    priority_queue<int> wolne;
    for (int v = 1; v <= n; v++) if (!czeka[v]) wolne.push(v);

    vector<int> kolejnosc;
    while (!wolne.empty()) {
        int v = wolne.top();
        wolne.pop();
        kolejnosc.push_back(v);
        for (int u : przed[v]) if (--czeka[u] == 0) wolne.push(u);
    }

    for (int i = n - 1; i >= 0; i--) cout << kolejnosc[i] << (i ? ' ' : '\n');
    return 0;
}

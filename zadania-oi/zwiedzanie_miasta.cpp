// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Z kazdego skrzyzowania wychodza 4 ulice i miasto jest spojne, wiec istnieje cykl Eulera: kazda ulica dokladnie raz.
// 2. Ponowny przejazd ulica tylko obniza zainteresowanie, wiec jesli suma wrazen jest mniejsza niz suma dlugosci, odpowiedz to NIE.
// 3. Inaczej wystarczy dobrze wybrac poczatek cyklu. Od atrakcji i do atrakcji i+1 zmiana wynosi s[i] - (l[i] + l[i+1]) / 2.
// 4. Zaczynamy w miejscu, gdzie suma prefiksowa zmian jest najmniejsza. Wtedy nigdy nie spada ponizej zera.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

void solve(){
    int n;
    cin >> n;
    int m = 2 * n;
    vector<int> a(m + 1), b(m + 1), l(m + 1), s(m + 1), byl(m + 1);
    vector<vector<int>> g(n + 1);
    int suma = 0;
    for(int i = 1; i <= m; i++){
        cin >> a[i] >> b[i] >> l[i] >> s[i];
        g[a[i]].pb(i);
        g[b[i]].pb(i);
        suma += s[i] - l[i];
    }
    if(suma < 0){
        cout << "NIE" << endl;
        return;
    }
    // cykl Eulera na stosie: (skrzyzowanie, ulica, ktora dojechalismy)
    vector<pair<int,int>> stos = {{1, 0}}, c;
    while(!stos.empty()){
        auto [v, e] = stos.back();
        while(!g[v].empty() && byl[g[v].back()]) g[v].pop_back();
        if(g[v].empty()){
            if(e) c.pb({v, e});
            stos.pop_back();
        } else {
            int u = g[v].back();
            byl[u] = 1;
            stos.pb({a[u] + b[u] - v, u});
        }
    }
    reverse(c.begin(), c.end());
    int start = 0, naj = 0, akt = 0;
    for(int i = 0; i + 1 < m; i++){
        int e = c[i].second, f = c[i + 1].second;
        akt += s[e] - l[e] / 2 - l[f] / 2;
        if(akt < naj){
            naj = akt;
            start = i + 1;
        }
    }
    rotate(c.begin(), c.begin() + start, c.end());
    cout << "TAK" << endl << m << endl;
    cout << c[0].second << ' ' << c[0].first << endl;
    for(int i = 1; i < m; i++) cout << c[i].second << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

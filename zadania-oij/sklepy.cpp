// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Sklepy (skl) - X OIG, zawody indywidualne, etap III

    Obserwacje:
    1. Podwyżki dotyczą tylko sąsiednich sklepów. Dla pary (i, i+1): jeśli wcześniej kupimy w i,
       zapłacimy dodatkowo a_i (w sklepie i+1), a jeśli w i+1, to b_i (w sklepie i).
    2. Pary są niezależne: każda orientacja krawędzi ścieżki jest acykliczna, więc da się ją zrealizować
       kolejnością zakupów. Wynik: suma c_i + suma min(a_i, b_i).
    3. Kolejność to sortowanie topologiczne (Kahn) grafu ścieżki z krawędziami i -> i+1, gdy a_i <= b_i,
       wpp. i+1 -> i.
    Złożoność: O(n).
*/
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
    vector<long long> c(n + 1), a(n + 1), b(n + 1);
    for(int i = 1; i <= n; i++) cin >> c[i];
    for(int i = 1; i < n; i++) cin >> a[i];
    for(int i = 1; i < n; i++) cin >> b[i];
    long long wynik = 0;
    for(int i = 1; i <= n; i++) wynik += c[i];
    vector<int> stopien(n + 1, 0);
    vector<bool> wPrawo(n + 1); // krawędź i -> i+1
    for(int i = 1; i < n; i++){
        wynik += min(a[i], b[i]);
        wPrawo[i] = (a[i] <= b[i]);
        if(wPrawo[i]) stopien[i + 1]++; else stopien[i]++;
    }
    vector<int> kol;
    for(int i = 1; i <= n; i++) if(stopien[i] == 0) kol.pb(i);
    for(int h = 0; h < (int)kol.size(); h++){
        int v = kol[h];
        if(v < n && wPrawo[v] && --stopien[v + 1] == 0) kol.pb(v + 1);
        if(v > 1 && !wPrawo[v - 1] && --stopien[v - 1] == 0) kol.pb(v - 1);
    }
    cout << wynik << endl;
    for(int i = 0; i < n; i++) cout << kol[i] << (i + 1 < n ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

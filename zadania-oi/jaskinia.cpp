// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Po pytaniu o komore v zostaje jedna ze skladowych drzewa bez v. Szukamy wiec numeracji wierzcholkow, w ktorej miedzy kazdymi dwoma o tym samym numerze lezy wierzcholek o wiekszym numerze. Wynik to najwiekszy numer (liczac od 0).
// 2. Numery nadajemy zachlannie od lisci. Dla poddrzewa pamietamy maske numerow widocznych z jego korzenia (niezaslonietych przez wieksze).
// 3. Jesli numer x widac z dwoch synow naraz, to v musi dostac numer wiekszy od x. Nie moze tez dostac numeru, ktory juz widac. Bierzemy najmniejszy mozliwy.
// 4. Numer wierzcholka v zaslania wszystkie mniejsze. Numery nie przekraczaja log2(n), wiec maska miesci sie w incie.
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
    vector<vector<int>> g(n + 1);
    for(int i = 1; i < n; i++){
        int a, b;
        cin >> a >> b;
        g[a].pb(b);
        g[b].pb(a);
    }
    vector<int> oj(n + 1), kol{1}, maska(n + 1), dwa(n + 1); // dwa - numery widoczne z co najmniej dwoch synow
    for(int i = 0; i < (int)kol.size(); i++)
        for(int u : g[kol[i]]) if(u != oj[kol[i]]) oj[u] = kol[i], kol.pb(u);
    for(int i = n - 1; i >= 0; i--){
        int v = kol[i], nr = 0;
        while(dwa[v] >> nr) nr++;            // wiekszy od kazdego powtorzonego
        while(maska[v] >> nr & 1) nr++;      // i jeszcze niewidoczny
        maska[v] = (maska[v] >> nr | 1) << nr; // mniejsze numery sa zasloniete
        int o = oj[v];
        dwa[o] |= maska[o] & maska[v];
        maska[o] |= maska[v];
    }
    cout << 31 - __builtin_clz(maska[1]) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

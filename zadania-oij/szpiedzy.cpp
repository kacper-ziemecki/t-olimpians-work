// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Szpiedzy (szp) - XIX OIJ, III etap

    Obserwacje:
    1. Spotkania, które zaaranżujemy, tworzą graf. Informacje przepływają tylko w jego spójnych
       składowych, więc z każdej składowej musi wrócić >= 1 agent. Jeden wystarczy: w drzewie
       rozpinającym składowej robimy spotkania od najgłębszych wierzchołków do korzenia
       (każdy spotyka się z ojcem, gdy zebrał już całe swoje poddrzewo), a potem korzeń wraca.
    2. Cykle i dodatkowi agenci tylko podnoszą koszt (C jest niemalejące), więc wybieramy las
       o j krawędziach: koszt = (suma wag lasu) + C_{N - j}, bo las ma N - j składowych.
    3. Najtańszy las o j krawędziach to pierwsze j krawędzi wybranych przez algorytm Kruskala
       (zachłanność działa dla każdego rozmiaru - własność matroidu grafowego). Sprawdzamy
       wszystkie j i bierzemy najlepsze.
    4. Harmonogram ma dokładnie N akcji: j spotkań i N - j powrotów.
    Złożoność: O(M log M).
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

typedef long long ll;

vector<int> rep; // find-union

int fnd(int x){
    while(rep[x] != x) x = rep[x] = rep[rep[x]];
    return x;
}

void solve(){
    int n, m;
    cin >> n;
    vector<ll> c(n + 1);
    for(int i = 1; i <= n; i++) cin >> c[i];
    cin >> m;
    vector<array<int, 3>> e(m); // (waga, a, b)
    for(auto &[w, a, b] : e) cin >> a >> b >> w;
    sort(e.begin(), e.end());

    // Kruskal - krawędzie lasu w kolejności wyboru  (obs. 3)
    rep.resize(n + 1);
    iota(rep.begin(), rep.end(), 0);
    vector<array<int, 3>> las;
    for(auto [w, a, b] : e)
        if(fnd(a) != fnd(b)){
            rep[fnd(a)] = fnd(b);
            las.pb({w, a, b});
        }

    // najlepsza liczba krawędzi j  (obs. 2)
    ll suma = 0, best = c[n];
    int bj = 0;
    for(int j = 1; j <= (int)las.size(); j++){
        suma += las[j - 1][0];
        if(suma + c[n - j] < best){ best = suma + c[n - j]; bj = j; }
    }

    // harmonogram: w każdym drzewie spotkania od liści do korzenia, potem powrót korzenia  (obs. 1)
    vector<vector<int>> g(n + 1);
    for(int j = 0; j < bj; j++){
        g[las[j][1]].pb(las[j][2]);
        g[las[j][2]].pb(las[j][1]);
    }
    cout << best << endl << n << endl;
    vector<int> ojciec(n + 1, 0);
    vector<bool> odw(n + 1, false);
    for(int r = 1; r <= n; r++){
        if(odw[r]) continue;
        vector<int> kol = {r}; // kolejność BFS = rosnąca głębokość
        odw[r] = true;
        for(int i = 0; i < (int)kol.size(); i++)
            for(int u : g[kol[i]])
                if(!odw[u]){
                    odw[u] = true;
                    ojciec[u] = kol[i];
                    kol.pb(u);
                }
        for(int i = (int)kol.size() - 1; i > 0; i--) cout << "s " << kol[i] << ' ' << ojciec[kol[i]] << endl;
        cout << "b " << r << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

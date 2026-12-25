// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dwie autostrady nie moga lezec po tej samej stronie, gdy ich przedzialy przecinaja sie, ale zaden nie zawiera drugiego: p < p' < q < q'. Trzeba wiec pokolorowac graf konfliktow dwoma kolorami.
// 2. Krawedzi moze byc bardzo duzo, ale przy przechodzeniu grafu wystarczy dla (p, q) znajdowac jeszcze nieodwiedzone konflikty: te o poczatku w (p, q) i najdalszym koncu oraz te o koncu w (p, q) i najwczesniejszym poczatku.
// 3. Robia to dwa drzewa przedzialowe po miastach. Kazda autostrade usuwamy raz, wiec calosc to O(k log n).
// 4. Na koniec sprawdzamy kolorowanie: po kazdej stronie linii autostrady musza sie zagniezdzac jak nawiasy, co sprawdza stos.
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

const int M = 1 << 15;
int n, k, p[M], q[M], kolor[M]; // kolor: 0 - nieodwiedzona, 1 - polnoc, 2 - poludnie

struct Drzewo{
    vector<pair<int,int>> l[M]; // l[v] - (klucz, autostrada) zaczepione w miescie v, najwiekszy klucz na koncu
    int t[2 * M];               // miasto z najwiekszym kluczem
    int klucz(int v){ return l[v].empty() ? 0 : l[v].back().first; }
    int lepsze(int a, int b){ return klucz(a) >= klucz(b) ? a : b; }
    void buduj(){
        for(int i = 0; i < M; i++){
            sort(l[i].begin(), l[i].end());
            t[i + M] = i;
        }
        for(int i = M - 1; i; i--) t[i] = lepsze(t[2 * i], t[2 * i + 1]);
    }
    void usun(int v){
        l[v].pop_back();
        for(int i = (v + M) / 2; i; i /= 2) t[i] = lepsze(t[2 * i], t[2 * i + 1]);
    }
    // nieodwiedzona autostrada z miast [a, b] o najwiekszym kluczu, jesli jest on wiekszy od prog; inaczej 0
    int znajdz(int a, int b, int prog){
        while(1){
            int w = 0;
            for(int i = a + M, j = b + M + 1; i < j; i /= 2, j /= 2){
                if(i & 1) w = lepsze(w, t[i++]);
                if(j & 1) w = lepsze(w, t[--j]);
            }
            if(klucz(w) <= prog) return 0;
            int e = l[w].back().second;
            usun(w);
            if(!kolor[e]) return e;
        }
    }
} pocz, kon;

// czy autostrady koloru c zagniezdzaja sie jak nawiasy
bool sprawdz(int c){
    vector<vector<int>> start(n + 1); // konce autostrad zaczynajacych sie w danym miescie
    vector<int> ile(n + 1), stos;     // ile autostrad konczy sie w danym miescie
    for(int i = 1; i <= k; i++) if(kolor[i] == c){
        start[p[i]].pb(q[i]);
        ile[q[i]]++;
    }
    for(int v = 1; v <= n; v++){
        while(ile[v]--){
            if(stos.back() != v) return 0;
            stos.pop_back();
        }
        sort(start[v].rbegin(), start[v].rend());
        for(int x : start[v]) stos.pb(x);
    }
    return 1;
}

void solve(){
    cin >> n >> k;
    for(int i = 1; i <= k; i++){
        cin >> p[i] >> q[i];
        pocz.l[p[i]].pb({q[i], i});
        kon.l[q[i]].pb({n + 1 - p[i], i});
    }
    pocz.buduj();
    kon.buduj();
    for(int s = 1; s <= k; s++) if(!kolor[s]){
        vector<int> kol = {s};
        kolor[s] = 1;
        while(!kol.empty()){
            int e = kol.back(), f;
            kol.pop_back();
            while((f = pocz.znajdz(p[e] + 1, q[e] - 1, q[e])) || (f = kon.znajdz(p[e] + 1, q[e] - 1, n + 1 - p[e]))){
                kolor[f] = 3 - kolor[e];
                kol.pb(f);
            }
        }
    }
    if(!sprawdz(1) || !sprawdz(2)){
        cout << "NIE" << endl;
        return;
    }
    for(int i = 1; i <= k; i++) cout << (kolor[i] == 1 ? 'N' : 'S') << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

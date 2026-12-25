// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Tniemy okno na pionowe paski w miejscach pionowych bokow wielokata.
// 2. W pasku widac tylko poziome boki, ktore przechodza przez caly pasek. Posortowane po y wyznaczaja na zmiane wnetrze i zewnetrze.
// 3. Przedzialy wnetrza przycinamy do okna. Przedzialy z sasiednich paskow sa polaczone, gdy maja wspolny odcinek.
// 4. Wynik to liczba spojnych skladowych (find-union). Paskow i bokow jest po O(n), wiec calosc dziala w O(n^2).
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

vector<int> oj;
int f(int v){
    while(oj[v] != v) v = oj[v] = oj[oj[v]];
    return v;
}

void solve(){
    int x1, y1, x2, y2, n;
    cin >> x1 >> y1 >> x2 >> y2 >> n; // okno: x w (x1, x2), y w (y2, y1)
    vector<pair<int,int>> p(n);
    for(auto &q : p) cin >> q.first >> q.second;

    vector<array<int,3>> boki; // poziome boki: y, lewy x, prawy x
    vector<int> xs = {x1, x2};
    for(int i = 0; i < n; i++){
        auto a = p[i], b = p[(i + 1) % n];
        if(a.second == b.second) boki.pb({a.second, min(a.first, b.first), max(a.first, b.first)});
        if(x1 < a.first && a.first < x2) xs.pb(a.first);
    }
    sort(boki.begin(), boki.end());
    sort(xs.begin(), xs.end());
    xs.erase(unique(xs.begin(), xs.end()), xs.end());

    int wyn = 0;
    vector<array<int,3>> pop; // przedzialy z poprzedniego paska: dol, gora, numer
    for(int i = 0; i + 1 < (int)xs.size(); i++){
        vector<array<int,3>> akt;
        int dol = -1;
        for(auto &b : boki) if(b[1] <= xs[i] && b[2] >= xs[i + 1]){
            if(dol == -1) dol = b[0]; // tu zaczyna sie wnetrze
            else{
                int l = max(dol, y2), r = min(b[0], y1);
                if(l < r){
                    akt.pb({l, r, (int)oj.size()});
                    oj.pb(oj.size());
                    wyn++;
                }
                dol = -1;
            }
        }
        // laczenie z poprzednim paskiem dwoma wskaznikami
        for(int a = 0, b = 0; a < (int)pop.size() && b < (int)akt.size(); ){
            if(max(pop[a][0], akt[b][0]) < min(pop[a][1], akt[b][1])){
                int u = f(pop[a][2]), v = f(akt[b][2]);
                if(u != v){
                    oj[u] = v;
                    wyn--;
                }
            }
            if(pop[a][1] < akt[b][1]) a++;
            else b++;
        }
        pop = akt;
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

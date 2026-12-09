// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Autobus (aut) - II OIG, etap I

    Obserwacje:
    1. Stan autobusu na przystanku jest wyznaczony jednoznacznie przez ulicę (środek ulicy,
       kierunek jazdy), więc optymalna trasa to suma optymalnych odcinków między kolejnymi
       przystankami - każdy liczymy osobno.
    2. Skręt z ulicy f na ulicę g (a_g = b_f) jest dozwolony, gdy kąt między ich kierunkami
       jest <= 90 stopni, czyli iloczyn skalarny wektorów kierunku jest >= 0.
    3. Graf, w którym wierzchołkami są ulice: D[g] = najmniejszy czas od środka ulicy s do
       wjazdu na ulicę g. Startujemy od końca s (czas t_s), przejazd całej ulicy f to 2 t_f.
       Przyjazd na przystanek przy ulicy e: D[e] + t_e. Gdy e_i = e_{i+1}, ten sam wzór
       wymusza objechanie pętli (nie zaczynamy z D[s] = 0).
    4. Dijkstra w wersji O(m^2) (m <= 500) dla każdego z p - 1 odcinków.
    Złożoność: O(p * m^2).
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
    int n, m, p;
    cin >> n >> m >> p;
    vector<long long> x(n + 1), y(n + 1);
    for(int i = 1; i <= n; i++) cin >> x[i] >> y[i];
    vector<int> a(m + 1), b(m + 1);
    vector<long long> t(m + 1);
    for(int i = 1; i <= m; i++) cin >> a[i] >> b[i] >> t[i];
    // nast[f] - ulice, na które wolno skręcić z końca ulicy f
    vector<vector<int>> nast(m + 1);
    for(int f = 1; f <= m; f++)
        for(int g = 1; g <= m; g++)
            if(a[g] == b[f]){
                long long dot = (x[b[f]] - x[a[f]]) * (x[b[g]] - x[a[g]])
                              + (y[b[f]] - y[a[f]]) * (y[b[g]] - y[a[g]]);
                if(dot >= 0) nast[f].pb(g);
            }
    vector<int> e(p);
    for(auto &v : e) cin >> v;
    const long long INF = LLONG_MAX;
    long long czas = 0;
    vector<long long> wyn;
    for(int i = 0; i + 1 < p; i++){
        int s = e[i];
        // D[g] - najmniejszy czas od środka ulicy s do wjazdu na ulicę g
        vector<long long> D(m + 1, INF);
        vector<char> odw(m + 1, 0);
        for(int g : nast[s]) D[g] = t[s];
        while(true){
            int f = -1;
            for(int j = 1; j <= m; j++)
                if(!odw[j] && D[j] != INF && (f == -1 || D[j] < D[f])) f = j;
            if(f == -1) break;
            odw[f] = 1;
            for(int g : nast[f]) D[g] = min(D[g], D[f] + 2 * t[f]);
        }
        if(D[e[i + 1]] == INF){
            cout << "NIE" << endl;
            return;
        }
        czas += D[e[i + 1]] + t[e[i + 1]];
        wyn.pb(czas);
    }
    for(auto v : wyn) cout << v << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

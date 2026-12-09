// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Piłeczki na podłodze (pnp) - XIII MOI, zawody indywidualne, etap I

    Obserwacje:
    1. Bałagan >= D wtedy i tylko wtedy, gdy graf z krawędziami między piłeczkami odległymi
       o mniej niż D jest dwudzielny (końce każdej krawędzi muszą mieć różne kolory).
    2. Dodajemy pary w kolejności rosnącej odległości (DSU z parzystością). Pierwsza para, która
       zamyka cykl nieparzysty, ma długość L - lepiej niż L się nie da (cykl nieparzysty z
       krawędzi <= L wymusza dwie piłeczki tego samego koloru w odległości <= L).
    3. Kolorowanie grafu przed tą krawędzią (parzystość w DSU) ma wszystkie pary tego
       samego koloru w odległości >= L, więc jest optymalne. Odległości porównujemy w kwadracie.
    Złożoność: O(n^2 log n).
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

vector<int> par, parity; // parity[v] = kolor v względem ojca

int find(int v){
    if(par[v] == v) return v;
    int r = find(par[v]);
    parity[v] ^= parity[par[v]];
    par[v] = r;
    return r;
}

void solve(){
    int n;
    cin >> n;
    vector<long long> x(n), y(n);
    for(int i = 0; i < n; i++) cin >> x[i] >> y[i];
    vector<tuple<long long, int, int>> e;
    e.reserve(1LL * n * (n - 1) / 2);
    for(int i = 0; i < n; i++)
        for(int j = i + 1; j < n; j++){
            long long dx = x[i] - x[j], dy = y[i] - y[j];
            e.emplace_back(dx * dx + dy * dy, i, j);
        }
    sort(e.begin(), e.end());
    par.resize(n); parity.assign(n, 0);
    iota(par.begin(), par.end(), 0);
    for(auto &[d, u, v] : e){
        int ru = find(u), rv = find(v);
        if(ru == rv){
            if(parity[u] == parity[v]) break; // cykl nieparzysty - koniec
            continue;
        }
        // łączymy tak, aby u i v miały różne kolory
        par[ru] = rv;
        parity[ru] = parity[u] ^ parity[v] ^ 1;
    }
    string s(n, 'N');
    for(int i = 0; i < n; i++){
        find(i);
        if(parity[i]) s[i] = 'C';
    }
    cout << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

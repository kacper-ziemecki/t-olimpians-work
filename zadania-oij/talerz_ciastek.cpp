// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Talerz ciastek (talerz) - VII OIG, zawody indywidualne, etap III

    Obserwacje:
    1. Ciastka o boku K mogą na siebie nachodzić, więc wzór da się ułożyć wtedy i tylko wtedy,
       gdy każde pole '#' należy do jakiegoś kwadratu K x K złożonego z samych '#'.
    2. Jeśli działa K, to działa K - 1 (kwadrat K x K to suma czterech kwadratów (K-1) x (K-1)),
       więc wyszukujemy binarnie największe K.
    3. Sprawdzenie dla K: sumy prefiksowe wskazują dobre kwadraty, tablica różnicowa 2D
       zaznacza pokryte pola, na koniec sprawdzamy, czy każde '#' jest pokryte.
    Złożoność: O(N * M * log min(N, M)).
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

int n, m;
vector<string> g;
vector<vector<int>> P, D; // P - sumy prefiksowe '#', D - tablica różnicowa pokrycia

bool da_sie(int k){
    for(auto &r : D) fill(r.begin(), r.end(), 0);
    for(int i = 0; i + k <= n; i++)
        for(int j = 0; j + k <= m; j++)
            if(P[i + k][j + k] - P[i][j + k] - P[i + k][j] + P[i][j] == k * k){
                D[i][j]++; D[i + k][j]--; D[i][j + k]--; D[i + k][j + k]++;
            }
    for(int i = 0; i < n; i++)
        for(int j = 0; j < m; j++){
            if(i) D[i][j] += D[i - 1][j];
            if(j) D[i][j] += D[i][j - 1];
            if(i && j) D[i][j] -= D[i - 1][j - 1];
            if(g[i][j] == '#' && D[i][j] == 0) return false;
        }
    return true;
}

void solve(){
    cin >> n >> m;
    g.resize(n);
    for(auto &s : g) cin >> s;
    P.assign(n + 1, vector<int>(m + 1, 0));
    D.assign(n + 1, vector<int>(m + 1, 0));
    for(int i = 0; i < n; i++)
        for(int j = 0; j < m; j++)
            P[i + 1][j + 1] = P[i][j + 1] + P[i + 1][j] - P[i][j] + (g[i][j] == '#');
    int lo = 1, hi = min(n, m); // K = 1 zawsze działa
    while(lo < hi){
        int mid = (lo + hi + 1) / 2;
        if(da_sie(mid)) lo = mid;
        else hi = mid - 1;
    }
    cout << lo << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Szachownica (szachownica) - VIII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. F_k(pole) = największa liczba osiągalna z pola w dokładnie k ruchach.
       F_0 = wartość pola, F_k(p) = max po sąsiadach q z F_{k-1}(q).
    2. k <= n, więc liczymy kolejne warstwy F_1..F_n (O(n^2) każda) i odpowiadamy na
       zapytania pogrupowane po k - w pamięci trzymamy tylko dwie warstwy.
    3. Brak ruchu (plansza 1 x 1) daje 0.
    Złożoność: O(n^3 + t).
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
    vector<vector<int>> F(n, vector<int>(n));
    for(auto &w : F) for(auto &x : w) cin >> x;
    int t;
    cin >> t;
    vector<vector<pair<int,int>>> zap(n + 1); // zap[k] = (indeks zapytania, pole)
    for(int i = 0; i < t; i++){
        int x, y, k;
        cin >> x >> y >> k;
        zap[k].pb({i, (x - 1) * n + (y - 1)});
    }
    vector<int> odp(t);
    vector<vector<int>> G(n, vector<int>(n));
    int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    for(int k = 1; k <= n; k++){
        // G = F_k na podstawie F = F_{k-1}
        for(int r = 0; r < n; r++)
            for(int c = 0; c < n; c++){
                int best = 0;
                for(int d = 0; d < 4; d++){
                    int nr = r + dr[d], nc = c + dc[d];
                    if(nr >= 0 && nr < n && nc >= 0 && nc < n) best = max(best, F[nr][nc]);
                }
                G[r][c] = best;
            }
        swap(F, G);
        for(auto &[i, p] : zap[k]) odp[i] = F[p / n][p % n];
    }
    for(int i = 0; i < t; i++) cout << odp[i] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

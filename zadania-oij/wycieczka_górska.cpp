// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wycieczka górska (wyc) - XX OIJ, II etap

    Obserwacje:
    1. Trasa musi być ściśle rosnąca, więc nie da się wrócić na już odwiedzony szczyt - graf
       "z niższego pola do wyższego sąsiada" jest acykliczny. Szukamy w nim najdłuższej ścieżki.
    2. dp[v] = najdłuższa trasa kończąca się na polu v = 1 + max dp[u] po sąsiadach u z H[u] < H[v].
    3. Pola przetwarzamy rosnąco po wysokości - wtedy wszyscy niżsi sąsiedzi są już policzeni.
       Pola o równej wysokości nie łączą się ze sobą (warunek ścisły), więc ich kolejność jest dowolna.
    4. Sortowanie zamiast DFS-a z pamięcią - przy 10^6 pól rekurencja mogłaby przepełnić stos.
    Złożoność: O(NM log(NM)).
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
    int n, m;
    cin >> n >> m;
    vector<int> h(n * m); // pole (x, y) ma numer x * m + y
    for(auto &x : h) cin >> x;

    vector<int> ord(n * m);
    iota(ord.begin(), ord.end(), 0);
    sort(ord.begin(), ord.end(), [&](int a, int b){ return h[a] < h[b]; }); // rosnąco po wysokości (obs. 3)

    vector<int> dp(n * m, 1);
    int dx[] = {1, -1, 0, 0}, dy[] = {0, 0, 1, -1};
    int ans = 0;
    for(int v : ord){
        int x = v / m, y = v % m;
        for(int d = 0; d < 4; d++){
            int nx = x + dx[d], ny = y + dy[d];
            if(nx < 0 || ny < 0 || nx >= n || ny >= m) continue;
            int u = nx * m + ny;
            if(h[u] < h[v]) dp[v] = max(dp[v], dp[u] + 1); // obs. 2
        }
        ans = max(ans, dp[v]);
    }
    cout << ans << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

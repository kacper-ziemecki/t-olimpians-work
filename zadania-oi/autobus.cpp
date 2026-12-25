// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Autobus jedzie tylko w prawo i w gore, wiec zabiera pasazerow ze skrzyzowan o niemalejacych x i y.
// 2. Skrzyzowania sortujemy po (x, y). Najlepszy wynik konczacy sie w danym skrzyzowaniu to jego pasazerowie plus maksimum wynikow wczesniejszych skrzyzowan o nie wiekszym y.
// 3. Maksimum po prefiksie y trzymamy w drzewie przedzialowym Fenwicka. Wspolrzedne y sa duze, wiec zamieniamy je na numery po posortowaniu.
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
    int n, m, k;
    cin >> n >> m >> k;
    vector<array<int, 3>> t(k);
    vector<int> ys, d(k + 1);
    for(auto &[x, y, p] : t) cin >> x >> y >> p, ys.pb(y);
    sort(t.begin(), t.end());
    sort(ys.begin(), ys.end());
    int wyn = 0;
    for(auto [x, y, p] : t){
        int i = upper_bound(ys.begin(), ys.end(), y) - ys.begin(), naj = 0;
        for(int j = i; j > 0; j -= j & -j) naj = max(naj, d[j]);
        naj += p;
        for(int j = i; j <= k; j += j & -j) d[j] = max(d[j], naj);
        wyn = max(wyn, naj);
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

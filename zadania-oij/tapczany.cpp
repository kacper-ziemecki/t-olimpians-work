// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Tapczany (tap) - VII OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Tapczan odrzucamy, gdy istnieje tańszy i większy od niego.
    2. Sortujemy po cenie i trzymamy największy rozmiar wśród tańszych - jeśli jest większy
       od rozmiaru bieżącego tapczanu, odrzucamy go.
    3. Numery odrzuconych sortujemy rosnąco.
    Złożoność: O(N log N).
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
    vector<long long> c(n), w(n);
    for(int i = 0; i < n; i++) cin >> c[i] >> w[i];
    vector<int> id(n);
    iota(id.begin(), id.end(), 0);
    sort(id.begin(), id.end(), [&](int a, int b){ return c[a] < c[b]; });
    long long mx = 0; // największy rozmiar wśród tańszych
    vector<int> odrz;
    for(int i : id){
        if(mx > w[i]) odrz.pb(i + 1);
        mx = max(mx, w[i]);
    }
    sort(odrz.begin(), odrz.end());
    cout << odrz.size() << endl;
    for(size_t k = 0; k < odrz.size(); k++) cout << odrz[k] << (k + 1 < odrz.size() ? ' ' : '\n');
    if(odrz.empty()) cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

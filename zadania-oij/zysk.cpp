// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zysk (zys) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Wspólny zysk dnia i to b_i + d_i - szukamy spójnego fragmentu o największej sumie.
    2. Algorytm Kadane; fuzja może nie dojść do skutku (przykład 3), więc wynik >= 0.
    Złożoność: O(N).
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
    vector<long long> b(n);
    for(auto &x : b) cin >> x;
    long long cur = 0, best = 0;
    for(int i = 0; i < n; i++){
        long long d;
        cin >> d;
        cur = max(0LL, cur + b[i] + d); // najlepszy fragment kończący się w dniu i
        best = max(best, cur);
    }
    cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

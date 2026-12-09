// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Informacje (inf) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Odwracamy kolejność informacji i do każdej dodajemy z powrotem A.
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
    int n, a;
    cin >> n >> a;
    vector<int> v(n);
    for(auto &x : v) cin >> x;
    for(int i = n - 1; i >= 0; i--) cout << v[i] + a << (i ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Park (par) - V OIG, etap I

    Obserwacje:
    1. Z przykładu: gdy na zachód nie ma wyższego punktu, wypisujemy wysokość samego punktu -
       czyli a_i to maksimum prefiksu w_1..w_i, a b_i to maksimum sufiksu w_i..w_n.
    2. Maksima sufiksowe liczymy od końca, prefiksowe na bieżąco.
    Złożoność: O(n).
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
    vector<int> w(n), suf(n);
    for(auto &x : w) cin >> x;
    for(int i = n - 1; i >= 0; i--) suf[i] = max(w[i], i + 1 < n ? suf[i + 1] : 0);
    int pre = 0;
    for(int i = 0; i < n; i++){
        pre = max(pre, w[i]);
        cout << pre << ' ' << suf[i] << '\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

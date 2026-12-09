// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zwycięzcy (zwy) - I OIG, etap II

    Obserwacje:
    1. Znajdujemy maksymalny wynik i wypisujemy (bez odstępów, w kolejności) litery
       'A' + i wszystkich zawodników, którzy go osiągnęli.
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
    vector<int> w(n);
    for(auto &x : w) cin >> x;
    int mx = *max_element(w.begin(), w.end());
    string out;
    for(int i = 0; i < n; i++) if(w[i] == mx) out += char('A' + i);
    cout << out << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

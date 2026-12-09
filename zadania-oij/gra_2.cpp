// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Gra (gra) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Opłaca się zawsze brać największy stos: zabiera on najwięcej sobie i jednocześnie
       przeciwnikowi.
    2. Bartek dostaje więc 1., 3., 5., ... największy stos - sortujemy malejąco i sumujemy.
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
    long long k;
    cin >> n >> k;
    vector<long long> a(n);
    for(auto &x : a) cin >> x;
    sort(a.rbegin(), a.rend());
    long long s = 0;
    for(int i = 0; i < n; i += 2) s += a[i];
    cout << (s >= k ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

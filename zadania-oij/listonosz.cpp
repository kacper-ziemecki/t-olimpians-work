// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Listonosz (listonosz) - X OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Trasa to cykl a1 -> a2 -> ... -> am -> a1, więc sumujemy odległości "taksówkowe"
       |x1 - x2| + |y1 - y2| kolejnych par (wraz z powrotem do a1).
    2. Suma może sięgać ~4 * 10^13, więc long long.
    Złożoność: O(n + m).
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
    vector<long long> x(n + 1), y(n + 1);
    for(int i = 1; i <= n; i++) cin >> x[i] >> y[i];
    vector<int> a(m);
    for(auto &v : a) cin >> v;
    long long wynik = 0;
    for(int i = 0; i < m; i++){
        int p = a[i], q = a[(i + 1) % m]; // ostatni wraca do a1
        wynik += llabs(x[p] - x[q]) + llabs(y[p] - y[q]);
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

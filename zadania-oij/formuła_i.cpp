// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Formuła I (for) - X OIG, zawody indywidualne, etap III

    Obserwacje:
    1. Bolid z pozycji p (liczonej od 0) przejeżdża w sekundach p + 1, p + 1 + n, p + 1 + 2n, ...
    2. Bolid 1 liczymy w sekundzie pos[1] + 1. Na kolejny bolid czekamy pos[k] - pos[k-1] sekund,
       jeśli jest dalej w kolejce, a wpp. n - (pos[k-1] - pos[k]) sekund (kolejne okrążenie).
    3. Wynik do ~n^2 = 4 * 10^10, więc long long.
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
    vector<int> pos(n + 1);
    for(int i = 0; i < n; i++){ int a; cin >> a; pos[a] = i; }
    long long t = pos[1] + 1;
    for(int k = 2; k <= n; k++){
        if(pos[k] > pos[k - 1]) t += pos[k] - pos[k - 1];
        else t += n - (pos[k - 1] - pos[k]);
    }
    cout << t << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

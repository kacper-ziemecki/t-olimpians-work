// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Trawnik (trawnik) - VIII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Pole (i, j) jest koszone dwa razy: na wysokości X_i i Y_j, a trawa jest początkowo
       wyższa od obu.
    2. Kosiarka tylko skraca trawę, więc wynik to min(X_i, Y_j).
    Złożoność: O(N * M).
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
    vector<int> X(n), Y(m);
    for(auto &x : X) cin >> x;
    for(auto &y : Y) cin >> y;
    for(int i = 0; i < n; i++){
        for(int j = 0; j < m; j++) cout << min(X[i], Y[j]) << (j + 1 < m ? ' ' : '\n');
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

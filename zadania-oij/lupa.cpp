// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Lupa (lup) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Lupa daje obraz pozorny w odległości n x, więc z równania soczewki 1/x - 1/(n x) = 1/f.
    2. Stąd x = f (n - 1) / n.
    Złożoność: O(1).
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
    double n, f;
    cin >> n >> f;
    cout << fixed << setprecision(3) << f * (n - 1) / n << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ile złota w złocie? (zloto) - X OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Próba P (w promilach) oznacza ułamek P / 1000.
    2. Skracamy przez nwd(P, 1000).
    Złożoność: O(log P).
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
    int P;
    cin >> P;
    int g = __gcd(P, 1000);
    cout << P / g << '/' << 1000 / g << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

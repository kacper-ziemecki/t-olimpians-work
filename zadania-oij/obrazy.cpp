// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Obrazy (obr) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Obraz rzeczywisty: 1/x + 1/(n x) = 1/f, więc ogniskowa f = n x / (n + 1).
    2. Obraz pozorny o powiększeniu n: 1/x' - 1/(n x') = 1/f, więc x' = f (n - 1) / n
       = x (n - 1) / (n + 1).
    3. Przesunięcie: x - x' = 2x / (n + 1). Wypisujemy z dokładnością do 0.001.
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
    double n, x;
    cin >> n >> x;
    cout << fixed << setprecision(3) << 2 * x / (n + 1) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

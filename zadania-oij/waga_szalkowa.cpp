// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Waga szalkowa (wagaszalkowa) - IX OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Punkt podparcia dzieli ramię na lewe L i prawe D - L.
    2. Równowaga momentów sił: W * L = X * (D - L), więc X = W * L / (D - L) (wynik jest całkowity).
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
    long long W, D, L;
    cin >> W >> D >> L;
    cout << W * L / (D - L) << endl; // równowaga momentów
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

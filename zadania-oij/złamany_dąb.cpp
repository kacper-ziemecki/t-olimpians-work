// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Złamany dąb (dab) - IX OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Pień wysokości x, odłamana część długości H - x i odległość D tworzą trójkąt prostokątny:
       x^2 + D^2 = (H - x)^2.
    2. Stąd x = (H^2 - D^2) / (2H) (wynik jest całkowity; H^2 <= 10^16 - long long).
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
    long long H, D;
    cin >> H >> D;
    cout << (H * H - D * D) / (2 * H) << endl; // z twierdzenia Pitagorasa
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

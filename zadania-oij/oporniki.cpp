// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Oporniki (opo) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Szeregowo: prąd I = U / 200, więc napięcie źródła E = I * (200 + 200k) = U (1 + k).
    2. Równolegle oba oporniki mają napięcie E: P = E^2 / 200 + E^2 / (200k) = E^2 (k + 1) / (200k).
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
    double U, k;
    cin >> U >> k;
    double E = U * (1 + k); // napięcie źródła
    cout << fixed << setprecision(3) << E * E * (k + 1) / (200 * k) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

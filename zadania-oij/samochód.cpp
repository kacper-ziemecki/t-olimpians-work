// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Samochód (samochod) - VIII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Przy stałym przyspieszeniu a na drodze s: v_k^2 - v_p^2 = 2as.
    2. Oba odcinki mają tę samą długość, więc v1^2 - v0^2 = v2^2 - v1^2,
       czyli v2 = sqrt(2 v1^2 - v0^2).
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
    double v0, v1;
    cin >> v0 >> v1;
    cout << fixed << setprecision(3) << sqrt(2 * v1 * v1 - v0 * v0) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

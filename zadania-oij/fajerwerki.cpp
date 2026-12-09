// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Fajerwerki (fajerwerki) - VIII OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Pierwszy wybuch nadaje całości (M = 0.1 kg) energię E1, więc wysokość maksymalna
       h = E1 / (M g), a czas spadku z niej t = sqrt(2h / g).
    2. Drugi wybuch rozrywa obiekt na dwie równe części lecące poziomo w przeciwne strony
       z tą samą prędkością u; zgodnie z przykładami każda część dostaje energię E2:
       u = sqrt(2 E2 / m), m = 0.05 kg.
    3. Odległość to 2 u t, co upraszcza się do sqrt(32 * E1 * E2).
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
    double E1, E2;
    cin >> E1 >> E2;
    const double g = 10, M = 0.1, m = 0.05;
    double h = E1 / (M * g), t = sqrt(2 * h / g), u = sqrt(2 * E2 / m);
    cout << fixed << setprecision(3) << 2 * u * t << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Pływający walec (ply) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Walec pływa zanurzony na głębokość s = 450 h / d (ciężar = wypór).
    2. Po wysunięciu o x potrzebna siła to ciężar - wypór = d g S x (liniowo rosnąca), więc
       praca W = d g S s^2 / 2 = g S (450 h)^2 / (2 d).
    3. Wyniki przykładów zgadzają się dla S = 0.455 m^2, więc takie pole przyjmujemy.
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
    const double g = 10, S = 0.455, ro = 450;
    double h, d;
    cin >> h >> d;
    cout << fixed << setprecision(3) << g * S * (ro * h) * (ro * h) / (2 * d) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

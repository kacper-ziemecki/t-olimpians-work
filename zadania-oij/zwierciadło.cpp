// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zwierciadło (zwierciadlo) - VIII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Ogniskowa zwierciadła f = R / 2 = 0.6 m. Z równania 1/x + 1/y = 1/f obraz punktu
       odległego o x leży w odległości y = x f / (x - f) (x > f, więc obraz rzeczywisty).
    2. Odcinek leży na osi, więc jego obrazem jest odcinek [y2, y1], a powiększenie to
       |y1 - y2| / (x2 - x1).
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
    double x1, x2;
    cin >> x1 >> x2;
    const double f = 0.6;
    double y1 = x1 * f / (x1 - f), y2 = x2 * f / (x2 - f);
    cout << fixed << setprecision(3) << fabs(y1 - y2) / (x2 - x1) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

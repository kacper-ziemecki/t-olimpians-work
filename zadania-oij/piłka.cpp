// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Piłka (pil) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Pionowa składowa prędkości przy podłodze: vy = sqrt(2 g H) (pozioma nie wpływa na nacisk).
    2. Odbicie sprężyste: pęd pionowy zmienia się z -m vy na +m vy, więc F t = 2 m vy.
    3. F = 2 m sqrt(2 g H) / t (zgodne z przykładami).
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
    const double m = 2, H = 1.2, g = 10;
    double t;
    cin >> t;
    cout << fixed << setprecision(3) << 2 * m * sqrt(2 * g * H) / t << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

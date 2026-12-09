// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kubeczki (kubeczki) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Kamyki trafiają do kubków 1, 1 + A, 1 + 2A, ... (z przykładu 2 2 2 2 2 -> 0), czyli kubek p
       ma kamyk, gdy p - 1 dzieli się przez A, B lub C.
    2. Dla q = p - 1 w przedziale [X - 1, Y - 1] liczymy wielokrotności z włączeniami-wyłączeniami
       po NWW: A + B + C - AB - AC - BC + ABC.
    3. Liczba wielokrotności d w [0, R] to R / d + 1 (0 dla R < 0).
    Złożoność: O(log) na przypadek.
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

long long ile(long long R, long long d){ return R < 0 ? 0 : R / d + 1; } // wielokrotności d w [0, R]
long long nww(long long a, long long b){ return a / __gcd(a, b) * b; }

void solve(){
    int T;
    cin >> T;
    while(T--){
        long long a, b, c, x, y;
        cin >> a >> b >> c >> x >> y;
        auto f = [&](long long d){ return ile(y - 1, d) - ile(x - 2, d); };
        long long ab = nww(a, b), ac = nww(a, c), bc = nww(b, c), abc = nww(ab, c);
        cout << f(a) + f(b) + f(c) - f(ab) - f(ac) - f(bc) + f(abc) << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

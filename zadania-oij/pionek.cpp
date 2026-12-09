// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Pionek (pio) - V OIG, etap II

    Obserwacje:
    1. Ruchy poziome i pionowe są niezależne. Kombinacjami ruchów o +-a_i da się przesunąć
       pionek w poziomie dokładnie o wielokrotności gx = NWD(a_1, ..., a_n) (Bezout);
       analogicznie w pionie o wielokrotności gy = NWD(b_1, ..., b_m).
    2. Osiągalne pola to (x, y) z x = 1 (mod gx) i y = 1 (mod gy), więc wynik to iloczyn
       liczby takich x w [x1, x2] i takich y w [y1, y2].
    3. Liczba t z [lo, hi], t = 1 (mod g), to floor((hi - 1) / g) - floor((lo - 2) / g)
       (dzielenie z zaokrągleniem w dół, także dla liczb ujemnych). Wynik do ~4 * 10^18.
    Złożoność: O((n + m) log 10^18).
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

long long podloga(long long a, long long b){ // floor(a / b) dla b > 0
    long long q = a / b;
    if(a % b != 0 && a < 0) q--;
    return q;
}

long long ile(long long lo, long long hi, long long g){ // liczby t z [lo, hi], t = 1 mod g
    return podloga(hi - 1, g) - podloga(lo - 2, g);
}

void solve(){
    int n, m;
    long long x1, y1, x2, y2;
    cin >> n >> m >> x1 >> y1 >> x2 >> y2;
    long long gx = 0, gy = 0;
    for(int i = 0; i < n; i++){ long long a; cin >> a; gx = __gcd(gx, a); }
    for(int i = 0; i < m; i++){ long long b; cin >> b; gy = __gcd(gy, b); }
    cout << ile(x1, x2, gx) * ile(y1, y2, gy) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

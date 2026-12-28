// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Obrot u = x + y, v = x - y zamienia odleglosc Manhattan na Chebysheva: max(|U-u_i|, |V-v_i|). Punkt (U, V) odpowiada skrzyzowaniu calkowitemu, gdy U i V maja te sama parzystosc.
// 2. Najdalsza odleglosc to D = max(U-umin, umax-U, V-vmin, vmax-V), a najdalej sa tylko punkty z czterech grup skrajnych (u = umin, u = umax, v = vmin, v = vmax). Liczba spoznionych to rozmiar sumy aktywnych grup (tych, ktore osiagaja D).
// 3. Mozliwych odpowiedzi jest wiec co najwyzej 15. Wystarczy sprawdzic U z {umin + D, umax - D}, gdzie D przebiega okolice W/2, H/2 i duze BIG (analogicznie V), i wszystkie pary o zgodnej parzystosci.
// 4. Rozmiary sum grup liczymy z masek przynaleznosci punktow (16 masek). Calosc sprawdzona brute force.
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

typedef long long ll;
typedef pair<ll,ll> pll;

void solve(){
    int n;
    cin >> n;
    vector<ll> u(n), v(n);
    for(int i = 0; i < n; i++){
        ll x, y; cin >> x >> y;
        u[i] = x + y; v[i] = x - y;
    }
    ll a = *min_element(u.begin(), u.end()), b = *max_element(u.begin(), u.end());
    ll c = *min_element(v.begin(), v.end()), d = *max_element(v.begin(), v.end());
    ll W = b - a, H = d - c, BIG = W + H + 10;
    // cnt[S] = liczba punktow nalezacych do ktorejs grupy z maski S
    vector<int> cnt(16, 0);
    for(int i = 0; i < n; i++){
        int m = (u[i] == a) | (u[i] == b) << 1 | (v[i] == c) << 2 | (v[i] == d) << 3;
        for(int S = 0; S < 16; S++) if(m & S) cnt[S]++;
    }
    vector<ll> Ds, CU, CV;
    for(ll D0 : {W / 2, (W + 1) / 2, H / 2, (H + 1) / 2, BIG, BIG + 1})
        for(ll e = -1; e <= 1; e++) Ds.pb(D0 + e);
    for(ll D : Ds){ CU.pb(a + D); CU.pb(b - D); CV.pb(c + D); CV.pb(d - D); }
    vector<bool> ok(n + 1, false);
    vector<pll> ans(n + 1);
    for(ll U : CU) for(ll V : CV){
        if((U - V) % 2 != 0) continue;
        ll p = U - a, q = b - U, r = V - c, s = d - V, D = max({p, q, r, s});
        int S = (p == D) | (q == D) << 1 | (r == D) << 2 | (s == D) << 3;
        int k = cnt[S];
        if(!ok[k]){ ok[k] = true; ans[k] = {(U + V) / 2, (U - V) / 2}; }
    }
    for(int k = 1; k <= n; k++){
        if(ok[k]) cout << ans[k].first << " " << ans[k].second << endl;
        else cout << "NIE" << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

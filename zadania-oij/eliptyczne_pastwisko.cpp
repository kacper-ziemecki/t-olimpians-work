// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Eliptyczne pastwisko (pastwisko) - VIII OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Kępy to punkty kratowe elipsy |PA| + |PB| <= R. Dla każdej kolumny x zbiór dobrych y
       jest przedziałem (wypukłość), więc wystarczy znaleźć jego końce - kolumn jest <= R + 3.
    2. W układzie elipsy (środek C, półosie a = R/2, b^2 = a^2 - |AB|^2/4, kierunek u = AB/|AB|)
       cięciwa w kolumnie x ma środek m = Cy - k*(x - Cx) i połowę długości
       pol = (a*b/W^2) * sqrt(W^2 - (x - Cx)^2), gdzie W^2 = b^2 uy^2 + a^2 ux^2,
       k = ux uy (b^2 - a^2) / W^2. Te szacunki poprawiamy testem punktu o 1-2 kroki.
    3. Test punktu: najpierw sqrt(p) + sqrt(q) w double (p, q < 2^53, więc dokładne). Tylko gdy
       wynik jest w odległości < 1e-6 od R, liczymy dokładnie na liczbach całkowitych:
       q <= R^2, D = R^2 + q - p >= 0 i 4 R^2 q <= D^2 (do ~4 * 10^24 - porównanie na dwóch
       słowach 64-bitowych, bo sędzia jest 32-bitowy i nie ma __int128).
    4. Przedział jest symetryczny względem m, więc jeśli kolumna ma punkt, to ma też jeden
       z punktów najbliższych m - od niego zaczynamy (gdy pol > 1, środek na pewno jest dobry).
    5. Przypadki zdegenerowane: R = 0 (jeden punkt) oraz |AB| = R (odcinek osiowy, R + 1 punktów).
    Złożoność: O(R).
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

typedef long long ll;
typedef unsigned long long ull;
ll X1, Y1, X2, Y2, R;

pair<ull,ull> mnoz(ull a, ull b){ // pełny iloczyn 64 x 64 -> (starsze, młodsze słowo)
    ull a0 = a & 0xffffffffULL, a1 = a >> 32, b0 = b & 0xffffffffULL, b1 = b >> 32;
    ull p00 = a0 * b0, p01 = a0 * b1, p10 = a1 * b0, p11 = a1 * b1;
    ull mid = (p00 >> 32) + (p01 & 0xffffffffULL) + (p10 & 0xffffffffULL);
    return {p11 + (p01 >> 32) + (p10 >> 32) + (mid >> 32), (p00 & 0xffffffffULL) | (mid << 32)};
}

bool dokladnie(ll x, ll y){ // |PA| + |PB| <= R na liczbach całkowitych
    ll p = (x - X1) * (x - X1) + (y - Y1) * (y - Y1);
    ll q = (x - X2) * (x - X2) + (y - Y2) * (y - Y2);
    ll R2 = R * R;
    if(q > R2) return false;
    ll D = R2 + q - p;
    if(D < 0) return false;
    return mnoz(4 * R2, q) <= mnoz(D, D);
}

bool dobry(ll x, ll y){ // szybko w double, dokładnie tylko tuż przy brzegu
    double a = x - X1, b = y - Y1, c = x - X2, d = y - Y2;
    double f = sqrt(a * a + b * b) + sqrt(c * c + d * d);
    if(f < R - 1e-6) return true;
    if(f > R + 1e-6) return false;
    return dokladnie(x, y);
}

void solve(){
    cin >> X1 >> Y1 >> X2 >> Y2 >> R;
    ll dx = X2 - X1, dy = Y2 - Y1;
    if(R == 0){ cout << 1 << endl; return; }
    if(dx * dx + dy * dy == R * R){ cout << __gcd(llabs(dx), llabs(dy)) + 1 << endl; return; }
    double L = sqrt((double)(dx * dx + dy * dy));
    double a2 = (double)R * R / 4, b2 = a2 - L * L / 4;
    double ux = 1, uy = 0;
    if(L > 0){ ux = dx / L; uy = dy / L; }
    double Cx = (X1 + X2) / 2.0, Cy = (Y1 + Y2) / 2.0;
    double W2 = b2 * uy * uy + a2 * ux * ux, W = sqrt(W2); // W - połowa szerokości elipsy
    double k = ux * uy * (b2 - a2) / W2, c = sqrt(a2 * b2) / W2;
    ll wynik = 0;
    for(ll x = (ll)floor(Cx - W) - 1; x <= (ll)ceil(Cx + W) + 1; x++){
        double d = x - Cx;
        double m = Cy - k * d, pol = c * sqrt(max(0.0, W2 - d * d)); // środek i połowa cięciwy
        ll r = (ll)floor(m + 0.5), st;
        if(pol > 1) st = r; // środek cięciwy na pewno w środku elipsy
        else {
            st = LLONG_MIN;
            for(ll kand : {r, r - 1, r + 1}) if(dobry(x, kand)){ st = kand; break; }
            if(st == LLONG_MIN) continue; // pusta kolumna
        }
        ll hi = max(st, (ll)floor(m + pol)), lo = min(st, (ll)ceil(m - pol));
        if(dobry(x, hi)){ while(dobry(x, hi + 1)) hi++; }
        else { while(!dobry(x, hi)) hi--; }
        if(dobry(x, lo)){ while(dobry(x, lo - 1)) lo--; }
        else { while(!dobry(x, lo)) lo++; }
        wynik += hi - lo + 1;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Bomba zabija wszystkich, gdy lezy we wszystkich kolach naraz. Szukamy najkrotszego prefiksu kol o pustej czesci wspolnej.
// 2. Trzymamy jeden punkt p czesci wspolnej. Jesli p lezy w nowym kole, to nic nie trzeba robic.
// 3. Jesli nie lezy, a czesc wspolna jest niepusta, to z jej wypuklosci pewien jej punkt lezy na brzegu nowego kola (na odcinku od p do punktu wspolnego).
// 4. Na okregu nowego kola kazde poprzednie kolo wycina luk. Przecinamy te luki jako przedzialy katow. Pusty wynik to koniec, niepusty daje nowe p.
// 5. Jeden krok to O(i), razem O(n^2). Styczne kola tez maja punkt wspolny, wiec porownujemy z malym marginesem.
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

typedef long double ld;
const ld PI = acosl(-1), EPS = 1e-12;
ld x[2005], y[2005], r[2005];

void solve(){
    int n;
    cin >> n;
    ld px = 0, py = 0;
    for(int i = 0; i < n; i++){
        cin >> x[i] >> y[i] >> r[i];
        if(i == 0){
            px = x[0], py = y[0];
            continue;
        }
        if(hypotl(px - x[i], py - y[i]) <= r[i] + 1e-9) continue;
        vector<pair<ld, ld>> luki = {{0, 2 * PI}}; // dozwolone katy na okregu i
        for(int j = 0; j < i && !luki.empty(); j++){
            ld dx = x[j] - x[i], dy = y[j] - y[i], d = hypotl(dx, dy);
            ld c = d ? (r[i] * r[i] + d * d - r[j] * r[j]) / (2 * r[i] * d) : (r[i] <= r[j] ? -2 : 2);
            if(c <= -1) continue;       // caly okrag i lezy w kole j
            if(c > 1 + EPS) luki.clear(); // okrag i nie ma punktow w kole j
            ld s = atan2l(dy, dx), w = acosl(min(c, (ld)1)) + EPS;
            vector<pair<ld, ld>> nowe;
            for(int k = -1; k <= 1; k++) for(auto [l, p] : luki){
                ld a = max(l, s - w + 2 * k * PI), b = min(p, s + w + 2 * k * PI);
                if(a <= b) nowe.pb({a, b});
            }
            // zszycie poczatku i konca okregu nie jest potrzebne, luki moga sie tu stykac
            luki = nowe;
        }
        if(luki.empty()){
            cout << i + 1 << endl;
            return;
        }
        ld s = (luki[0].first + luki[0].second) / 2;
        px = x[i] + r[i] * cosl(s);
        py = y[i] + r[i] * sinl(s);
    }
    cout << "NIE" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

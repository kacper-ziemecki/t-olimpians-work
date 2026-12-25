// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Podobienstwo przeprowadza srodek ciezkosci na srodek ciezkosci. Mnozymy wspolrzedne przez k i przesuwamy srodek ciezkosci do (0, 0), wszystko zostaje calkowite.
// 2. Punkty (poza samym srodkiem) sortujemy po kacie, a przy rownym kacie po odleglosci. Kazdy punkt opisujemy trojka: kwadrat odleglosci oraz iloczyn skalarny i wektorowy z nastepnym punktem. Obrot nie zmienia tych trojek, tylko miejsce startu.
// 3. Jednokladnosc mnozy wszystkie liczby przez to samo, wiec dzielimy je przez wspolne NWD.
// 4. Dwa cykliczne ciagi trojek sa rowne, gdy maja rowne najmniejsze leksykograficznie przesuniecie (liczymy je liniowo).
// 5. Symetrie sprawdzamy, porownujac tez z odbitym wzorem (x -> -x).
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
typedef array<ll, 3> trojka;
typedef vector<pair<ll, ll>> punkty;

// opis zbioru niezalezny od obrotu, przesuniecia i skali
vector<trojka> opis(punkty p){
    ll n = p.size(), sx = 0, sy = 0;
    for(auto &[x, y] : p) sx += x, sy += y;
    for(auto &[x, y] : p) x = x * n - sx, y = y * n - sy;
    p.erase(remove(p.begin(), p.end(), pair<ll, ll>(0, 0)), p.end());
    auto dol = [](const pair<ll, ll> &a){ return a.second < 0 || (a.second == 0 && a.first < 0); };
    sort(p.begin(), p.end(), [&](const pair<ll, ll> &a, const pair<ll, ll> &b){
        bool da = dol(a), db = dol(b);
        if(da != db) return da < db;
        ll w = a.first * b.second - a.second * b.first;
        if(w) return w > 0;
        return abs(a.first) + abs(a.second) < abs(b.first) + abs(b.second);
    });
    int m = p.size();
    vector<trojka> t(m);
    ll d = 0;
    for(int i = 0; i < m; i++){
        auto [x, y] = p[i];
        auto [u, v] = p[(i + 1) % m];
        t[i] = {x * x + y * y, x * u + y * v, x * v - y * u};
        for(ll a : t[i]) d = __gcd(d, abs(a));
    }
    for(auto &x : t) for(ll &a : x) a /= d;
    // najmniejsze przesuniecie cykliczne
    int i = 0, j = 1, k = 0;
    while(i < m && j < m && k < m){
        const trojka &a = t[(i + k) % m], &b = t[(j + k) % m];
        if(a == b){
            k++;
            continue;
        }
        if(a > b) i += k + 1;
        else j += k + 1;
        if(i == j) j++;
        k = 0;
    }
    rotate(t.begin(), t.begin() + min(i, j) % max(m, 1), t.end());
    return t;
}

punkty wczytaj(){
    int k;
    cin >> k;
    punkty p(k);
    for(auto &[x, y] : p) cin >> x >> y;
    return p;
}

void solve(){
    punkty p = wczytaj();
    unsigned k = p.size();
    vector<trojka> a = opis(p);
    for(auto &q : p) q.first *= -1;
    vector<trojka> b = opis(p);
    int n;
    cin >> n;
    while(n--){
        p = wczytaj();
        bool ok = p.size() == k;
        if(ok){
            vector<trojka> c = opis(p);
            ok = c == a || c == b;
        }
        cout << (ok ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

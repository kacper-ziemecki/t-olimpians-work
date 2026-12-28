// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kat ABC to obrot od wektora A-B do C-B przeciwnie do wskazowek zegara. Warunek kat ABC = kat DCB oznacza, ze D-C jest przeciwnie skierowany do A-B (katy naprzemianlegle).
// 2. Zostaje warunek 0 < kat < 90: cross(d, C-B) > 0 i dot(d, C-B) > 0, gdzie d to kierunek A-B. Wszystkie cztery punkty sa wtedy rozne.
// 3. W ukladzie (dot(d,P), cross(d,P)) punkt C musi scisle dominowac B. Wynik to suma po kierunkach d, po B i po C dominujacych B, iloczynu ahead_d(B) * behind_d(C) (ahead i behind to liczby punktow na prostej przed i za punktem).
// 4. Kierunki d i -d daja te sama sume, wiec bierzemy tylko kanoniczne kierunki i mnozymy przez 2.
// 5. Grupujemy pary punktow (posortowanych leksykograficznie) po kierunku (sortowanie iloczynem wektorowym). W kazdej grupie liczymy dominacje Fenwickiem. Lacznie O(n^2 log n).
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
typedef pair<int,int> pii;
typedef pair<ll,ll> pll;

int n;
vector<ll> X, Y;
inline ll vx(const pii &p){ return X[p.second] - X[p.first]; }
inline ll vy(const pii &p){ return Y[p.second] - Y[p.first]; }

void solve(){
    cin >> n;
    vector<pll> P(n);
    for(auto &p : P) cin >> p.first >> p.second;
    sort(P.begin(), P.end());
    X.resize(n); Y.resize(n);
    for(int i = 0; i < n; i++){ X[i] = P[i].first; Y[i] = P[i].second; }
    // pary (i<j): wektor j-i jest kanoniczny (dx>0 lub dx==0, dy>0)
    vector<pii> pr;
    pr.reserve((size_t)n * (n - 1) / 2);
    for(int i = 0; i < n; i++) for(int j = i + 1; j < n; j++) pr.pb({i, j});
    sort(pr.begin(), pr.end(), [](const pii &a, const pii &b){
        return vx(a) * vy(b) - vy(a) * vx(b) > 0;
    });
    vector<int> ahead(n, 0), behind(n, 0), stamp(n, -1);
    vector<ll> fw;
    ll tot = 0;
    size_t s = 0;
    while(s < pr.size()){
        size_t t = s + 1;
        ll ex = vx(pr[s]), ey = vy(pr[s]);
        while(t < pr.size() && ex * vy(pr[t]) - ey * vx(pr[t]) == 0) t++;
        if(t - s >= 2){
            vector<int> pts;
            for(size_t q = s; q < t; q++){
                for(int v : {pr[q].first, pr[q].second})
                    if(stamp[v] != (int)s){ stamp[v] = s; ahead[v] = behind[v] = 0; pts.pb(v); }
                ahead[pr[q].first]++; behind[pr[q].second]++;
            }
            // wspolrzedne: dot (wzdluz kierunku) i cross (numer prostej)
            int k = pts.size();
            vector<ll> dt(k), cr(k);
            for(int q = 0; q < k; q++){
                int v = pts[q];
                dt[q] = ex * X[v] + ey * Y[v];
                cr[q] = ex * Y[v] - ey * X[v];
            }
            vector<ll> cs(cr);
            sort(cs.begin(), cs.end());
            cs.erase(unique(cs.begin(), cs.end()), cs.end());
            if(cs.size() >= 2){
                vector<int> ord(k);
                iota(ord.begin(), ord.end(), 0);
                sort(ord.begin(), ord.end(), [&](int a, int b){ return dt[a] < dt[b]; });
                int m = cs.size();
                fw.assign(m + 1, 0);
                for(int a = 0; a < k; ){
                    int b = a;
                    while(b < k && dt[ord[b]] == dt[ord[a]]) b++;
                    // zapytania: suma ahead dla scisle mniejszego dot i cross
                    for(int q = a; q < b; q++){
                        int r = lower_bound(cs.begin(), cs.end(), cr[ord[q]]) - cs.begin();
                        ll sm = 0;
                        for(int x = r; x > 0; x -= x & -x) sm += fw[x];
                        tot += sm * behind[pts[ord[q]]];
                    }
                    for(int q = a; q < b; q++){
                        int r = lower_bound(cs.begin(), cs.end(), cr[ord[q]]) - cs.begin() + 1;
                        for(int x = r; x <= m; x += x & -x) fw[x] += ahead[pts[ord[q]]];
                    }
                    a = b;
                }
            }
        }
        s = t;
    }
    cout << 2 * tot << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

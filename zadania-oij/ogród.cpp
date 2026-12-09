// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ogród (ogrod) - X OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Najkrótsze ścieżki z (p1, p2) do (k1, k2) idą tylko w dół i w prawo. Niech best(X, Y) to najwięcej
       owoców na takiej ścieżce z X do Y. Ania (A) musi leżeć w prostokącie, a odpowiedź to TAK wtedy
       i tylko wtedy, gdy best(P, A) + best(A, K) - w(A) == best(P, K).
    2. Wszystkie 3T zapytań best liczymy offline metodą "dziel i zwyciężaj" po kolumnach. Dla przedziału
       kolumn [lo, hi] i środka mid obsługujemy zapytania z c1 <= mid <= c2; resztę przekazujemy rekurencyjnie
       do połówek.
    3. Każda ścieżka przecina kolumnę mid w jakimś wierszu r. Dla każdego r liczymy DP: najlepsza droga
       z każdego pola na lewo od mid do (r, mid) i z (r, mid) do każdego pola na prawo.
       Wtedy best = max po r z L[r1][c1] + R[r2][c2] - w(r, mid).
    Złożoność: O(N^2 M log M + N T).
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

struct Zap { int r1, c1, r2, c2, id; };
int N, M;
vector<vector<int>> w, Lt, Rt;
vector<int> res;

void dc(int lo, int hi, vector<Zap> &qs){
    if(qs.empty()) return;
    int mid = (lo + hi) / 2;
    vector<Zap> lewe, prawe, tu;
    for(auto &q : qs){
        if(q.c2 < mid) lewe.pb(q);
        else if(q.c1 > mid) prawe.pb(q);
        else tu.pb(q);
    }
    if(!tu.empty()){
        for(int r = 0; r < N; r++){
            // Lt[i][j] - najlepsza droga z (i, j) do (r, mid), i <= r, lo <= j <= mid
            for(int i = r; i >= 0; i--)
                for(int j = mid; j >= lo; j--){
                    int b = 0;
                    if(i < r) b = Lt[i + 1][j];
                    if(j < mid) b = max(b, Lt[i][j + 1]);
                    Lt[i][j] = w[i][j] + b;
                }
            // Rt[i][j] - najlepsza droga z (r, mid) do (i, j), i >= r, mid <= j <= hi
            for(int i = r; i < N; i++)
                for(int j = mid; j <= hi; j++){
                    int b = 0;
                    if(i > r) b = Rt[i - 1][j];
                    if(j > mid) b = max(b, Rt[i][j - 1]);
                    Rt[i][j] = w[i][j] + b;
                }
            for(auto &q : tu)
                if(q.r1 <= r && r <= q.r2)
                    res[q.id] = max(res[q.id], Lt[q.r1][q.c1] + Rt[q.r2][q.c2] - w[r][mid]);
        }
    }
    if(lo < mid) dc(lo, mid - 1, lewe);
    if(mid < hi) dc(mid + 1, hi, prawe);
}

void solve(){
    cin >> N >> M;
    w.assign(N, vector<int>(M));
    for(auto &row : w) for(auto &x : row) cin >> x;
    Lt.assign(N, vector<int>(M)); Rt.assign(N, vector<int>(M));
    int T;
    cin >> T;
    vector<Zap> qs;
    vector<array<int,6>> zap(T);
    vector<bool> wewnatrz(T);
    for(int t = 0; t < T; t++){
        auto &z = zap[t];
        for(auto &x : z){ cin >> x; x--; }
        auto [p1, p2, k1, k2, a1, a2] = z;
        wewnatrz[t] = (p1 <= a1 && a1 <= k1 && p2 <= a2 && a2 <= k2);
        if(!wewnatrz[t]) continue;
        qs.pb({p1, p2, k1, k2, 3 * t});     // best(P, K)
        qs.pb({p1, p2, a1, a2, 3 * t + 1}); // best(P, A)
        qs.pb({a1, a2, k1, k2, 3 * t + 2}); // best(A, K)
    }
    res.assign(3 * T, -1);
    dc(0, M - 1, qs);
    for(int t = 0; t < T; t++){
        bool ok = wewnatrz[t] && res[3*t+1] + res[3*t+2] - w[zap[t][4]][zap[t][5]] == res[3*t];
        cout << (ok ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Przyjęcie (prz) - X OIG, zawody indywidualne, etap III

    Obserwacje:
    1. Talerzyki: p_1 = c, p_(i+1) = max(0, a_i - p_i). Dopóki max nie "obcina", ciąg spełnia
       p_(i+1) = a_i - p_i, więc p_i = G_i + (-1)^(i+1) d, gdzie G_1 = 0, G_(i+1) = a_i - G_i, a d to stała
       (dla startu d = c).
    2. Obcięcie w kroku i (p_i > a_i) zachodzi: dla nieparzystych i gdy d > A_i = a_i - G_i, dla parzystych
       gdy d < B_i = G_i - a_i. Pierwsze takie i >= j znajdujemy zejściem po drzewach przedziałowych
       (minimum A, maksimum B).
    3. Po obcięciu w kroku k mamy p_(k+1) = 0, czyli proces startuje od nowa z wartością 0 w miejscu k + 1.
       T[j] - suma od talerzyka j przy p_j = 0 (wtedy d = (-1)^j G_j) liczymy od końca:
       T[j] = suma p_i dla i w [j, k] + T[k+1]. Sumy p_i liczymy z sum prefiksowych G i znaków.
    4. Wynik dla c: to samo dla j = 1, d = c.
    Złożoność: O((n + q) log n).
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
const ll INF = LLONG_MAX / 4;
int n;
vector<ll> tA, tB; // drzewa: minimum A (nieparzyste i), minimum -B (parzyste i)

void build(vector<ll> &t, vector<ll> &v, int node, int l, int r){
    if(l == r){ t[node] = v[l]; return; }
    int m = (l + r) / 2;
    build(t, v, 2 * node, l, m); build(t, v, 2 * node + 1, m + 1, r);
    t[node] = min(t[2 * node], t[2 * node + 1]);
}
// pierwszy indeks >= j z wartością < v, albo -1
int first(vector<ll> &t, int node, int l, int r, int j, ll v){
    if(r < j || t[node] >= v) return -1;
    if(l == r) return l;
    int m = (l + r) / 2;
    int res = first(t, 2 * node, l, m, j, v);
    return res != -1 ? res : first(t, 2 * node + 1, m + 1, r, j, v);
}

void solve(){
    int q;
    cin >> n >> q;
    vector<ll> a(n + 2), G(n + 2), PG(n + 2, 0), PS(n + 2, 0);
    for(int i = 1; i <= n; i++) cin >> a[i];
    G[1] = 0;
    for(int i = 1; i <= n; i++) G[i + 1] = a[i] - G[i];
    for(int i = 1; i <= n + 1; i++){
        PG[i] = PG[i - 1] + G[i];
        PS[i] = PS[i - 1] + (i % 2 == 1 ? 1 : -1); // suma (-1)^(i+1)
    }
    vector<ll> A(n + 1, INF), mB(n + 1, INF);
    for(int i = 1; i <= n; i++){
        if(i % 2 == 1) A[i] = a[i] - G[i];
        else mB[i] = -(G[i] - a[i]);
    }
    tA.assign(4 * n + 4, INF); tB.assign(4 * n + 4, INF);
    build(tA, A, 1, 1, n); build(tB, mB, 1, 1, n);
    // pierwsze obcięcie w [j, n] dla stałej d (lub n + 1, gdy brak)
    auto obciecie = [&](int j, ll d){
        int k = n + 1;
        int x = first(tA, 1, 1, n, j, d);     // A_i < d
        int y = first(tB, 1, 1, n, j, -d);    // -B_i < -d, czyli B_i > d
        if(x != -1) k = min(k, x);
        if(y != -1) k = min(k, y);
        return k;
    };
    auto suma = [&](int j, int k, ll d){ return (PG[k] - PG[j - 1]) + d * (PS[k] - PS[j - 1]); };
    vector<ll> T(n + 2, 0);
    for(int j = n; j >= 1; j--){
        ll d = (j % 2 == 0 ? G[j] : -G[j]); // p_j = 0
        int k = obciecie(j, d);
        T[j] = (k == n + 1) ? suma(j, n + 1, d) : suma(j, k, d) + T[k + 1];
    }
    for(ll c = 1; c <= q; c++){
        int k = obciecie(1, c);
        cout << ((k == n + 1) ? suma(1, n + 1, c) : suma(1, k, c) + T[k + 1]) << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kopiec (kop) - Letni obóz treningowy OIJ 2020, dzień 4

    Obserwacje:
    1. Tablica jest kopcem <=> D[i] = T[i] - T[i / 2] >= 0 dla każdego i >= 2.
    2. Dodanie z do T[x..y] zmienia D[i] tylko, gdy dokładnie jeden z {i, i/2} leży w [x, y]:
       - i w [x, y], ojciec poza nim (i/2 < x)  =>  i z [x, min(y, 2x - 1)]: D[i] += z,
       - ojciec w [x, y], i poza nim (i > y)    =>  i z [max(2x, y + 1), min(2y + 1, N)]: D[i] -= z.
       Oba zbiory to spójne przedziały indeksów!
    3. Drzewo przedziałowe z dodawaniem na przedziale i minimum: po każdej operacji sprawdzamy,
       czy min D[2..N] >= 0. Wartości rosną do ~3 * 10^14 - long long.
    Złożoność: O((N + Q) log N).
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
int n;
vector<ll> mn, lz; // minimum w poddrzewie (z uwzględnieniem lz węzła) i leniwe dodawanie

void build(int v, int l, int r, const vector<ll> &d){
    if(l == r){ mn[v] = d[l]; return; }
    int m = (l + r) / 2;
    build(2 * v, l, m, d); build(2 * v + 1, m + 1, r, d);
    mn[v] = min(mn[2 * v], mn[2 * v + 1]);
}
void add(int v, int l, int r, int ql, int qr, ll z){
    if(qr < l || r < ql) return;
    if(ql <= l && r <= qr){ mn[v] += z; lz[v] += z; return; }
    int m = (l + r) / 2;
    add(2 * v, l, m, ql, qr, z); add(2 * v + 1, m + 1, r, ql, qr, z);
    mn[v] = min(mn[2 * v], mn[2 * v + 1]) + lz[v];
}

void solve(){
    cin >> n;
    vector<ll> t(n + 1), d(n + 1, 0);
    for(int i = 1; i <= n; i++) cin >> t[i];
    int q;
    cin >> q;
    if(n == 1){ // brak par rodzic-dziecko - zawsze kopiec
        for(int i = 0; i <= q; i++){ ll x, y, z; if(i < q) cin >> x >> y >> z; cout << "TAK" << endl; }
        return;
    }
    for(int i = 2; i <= n; i++) d[i] = t[i] - t[i / 2];
    mn.assign(4 * n, 0); lz.assign(4 * n, 0);
    build(1, 2, n, d);
    cout << (mn[1] >= 0 ? "TAK" : "NIE") << endl;
    while(q--){
        ll x, y, z;
        cin >> x >> y >> z;
        ll l1 = max(x, 2LL), r1 = min(y, 2 * x - 1);          // i w [x, y], ojciec przed x
        if(l1 <= r1) add(1, 2, n, l1, r1, z);
        ll l2 = max(2 * x, y + 1), r2 = min(2 * y + 1, (ll)n); // ojciec w [x, y], i za y
        if(l2 <= r2) add(1, 2, n, l2, r2, -z);
        cout << (mn[1] >= 0 ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Najdłuższe ścieżki (naj) - Letni obóz treningowy OIJ 2020, dzień 3

    Obserwacje:
    1. Drzewo: DP po drzewie ukorzenionym. Dla wierzchołka v: h[v] - największa głębokość w poddrzewie,
       c[v] - liczba wierzchołków na tej głębokości. Każdą parę liczymy w jej LCA: łączymy kolejne
       poddrzewa dzieci (h + 1, c) z najlepszym dotychczasowym (zaczynając od samego v: (0, 1)).
       Najlepsza długość i liczba par -> odpowiedź (w drzewie jedna najkrótsza ścieżka na parę).
    2. Meduza = cykl c_0..c_{k-1} z drzewami T_i zawieszonymi na c_i (cykl znajdujemy obcinając liście).
       - pary w tym samym T_i: jak w drzewie (droga przez cykl nie jest ścieżką prostą),
       - pary u z T_i, v z T_j: długość = d_i(u) + d_j(v) + min(|i-j|, k-|i-j|), więc liczą się tylko
         najgłębsze wierzchołki: h_i + h_j + odl(i, j), liczba c_i * c_j. Gdy |i-j| = k/2,
         są DWIE najkrótsze ścieżki (oba łuki).
    3. Pary przez cykl: podwajamy cykl. Dla j i odległości d = 1..floor(k/2) bierzemy t = j + k - d:
       wartość (h_{t mod k} - t) + (h_j + j + k). Max z licznością na przedziale t - drzewo przedziałowe.
       Para antypodyczna (d = k/2) policzy się z obu końców - dokładnie tyle, ile jest ścieżek.
    Złożoność: O(N log N).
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
ll bestD = -1, bestCnt = 0;
void upd(ll d, ll c){
    if(c == 0) return;
    if(d > bestD){ bestD = d; bestCnt = c; }
    else if(d == bestD) bestCnt += c;
}

// drzewo przedziałowe: (max, liczność maksimum)
int SZ;
vector<pair<ll, ll>> seg;
pair<ll, ll> comb(pair<ll, ll> a, pair<ll, ll> b){
    if(a.first != b.first) return a.first > b.first ? a : b;
    return {a.first, a.second + b.second};
}
pair<ll, ll> query(int l, int r){ // [l, r]
    pair<ll, ll> res = {LLONG_MIN, 0};
    for(l += SZ, r += SZ + 1; l < r; l >>= 1, r >>= 1){
        if(l & 1) res = comb(res, seg[l++]);
        if(r & 1) res = comb(res, seg[--r]);
    }
    return res;
}

void solve(){
    int n, m;
    cin >> n >> m;
    vector<int> eu(m), ev(m), deg(n + 1, 0);
    for(int i = 0; i < m; i++){ cin >> eu[i] >> ev[i]; deg[eu[i]]++; deg[ev[i]]++; }
    if(n == 1){ cout << 0 << endl << 1 << endl; return; }
    // lista sąsiedztwa w tablicach (CSR)
    vector<int> start(n + 2, 0), adj(2 * m);
    for(int v = 1; v <= n; v++) start[v + 1] = start[v] + deg[v];
    vector<int> pos(start.begin(), start.end());
    for(int i = 0; i < m; i++){ adj[pos[eu[i]]++] = ev[i]; adj[pos[ev[i]]++] = eu[i]; }

    vector<char> onCyc(n + 1, 0);
    vector<int> cyc; // wierzchołki cyklu po kolei
    if(m == n){
        // obcinamy liście - zostaje cykl
        vector<int> d(deg), q;
        vector<char> removed(n + 1, 0);
        for(int v = 1; v <= n; v++) if(d[v] == 1) q.pb(v);
        for(size_t i = 0; i < q.size(); i++){
            int v = q[i];
            removed[v] = 1;
            for(int e = start[v]; e < start[v + 1]; e++)
                if(!removed[adj[e]] && --d[adj[e]] == 1) q.pb(adj[e]);
        }
        for(int v = 1; v <= n; v++) if(!removed[v]) onCyc[v] = 1;
        int s = 1;
        while(!onCyc[s]) s++;
        int prev = -1, cur = s;
        do{
            cyc.pb(cur);
            int nxt = -1;
            for(int e = start[cur]; e < start[cur + 1]; e++)
                if(onCyc[adj[e]] && adj[e] != prev){ nxt = adj[e]; break; }
            prev = cur; cur = nxt;
        } while(cur != s);
    }
    else cyc.pb(1); // drzewo: jeden korzeń

    // DP na drzewach zawieszonych na korzeniach (bez krawędzi cyklu)
    vector<ll> h(n + 1, 0), c(n + 1, 0);
    vector<int> par(n + 1, 0), order;
    order.reserve(n);
    for(int r : cyc){
        vector<int> st = {r};
        par[r] = 0;
        while(!st.empty()){
            int v = st.back(); st.pop_back();
            order.pb(v);
            for(int e = start[v]; e < start[v + 1]; e++){
                int u = adj[e];
                if(u == par[v] || onCyc[u]) continue;
                par[u] = v;
                st.pb(u);
            }
        }
    }
    for(int i = n - 1; i >= 0; i--){
        int v = order[i];
        ll bh = 0, bc = 1; // sam v
        for(int e = start[v]; e < start[v + 1]; e++){
            int u = adj[e];
            if(u == par[v] || onCyc[u]) continue;
            upd(bh + h[u] + 1, bc * c[u]); // pary z LCA w v
            if(h[u] + 1 > bh){ bh = h[u] + 1; bc = c[u]; }
            else if(h[u] + 1 == bh) bc += c[u];
        }
        h[v] = bh; c[v] = bc;
    }

    // pary przechodzące przez cykl
    int k = cyc.size();
    if(k >= 3){
        SZ = 1;
        while(SZ < 2 * k) SZ <<= 1;
        seg.assign(2 * SZ, {LLONG_MIN, 0});
        for(int t = 0; t < 2 * k; t++){
            int v = cyc[t % k];
            seg[SZ + t] = {h[v] - t, c[v]};
        }
        for(int i = SZ - 1; i >= 1; i--) seg[i] = comb(seg[2 * i], seg[2 * i + 1]);
        for(int j = 0; j < k; j++){
            int v = cyc[j];
            auto best = query(j + k - k / 2, j + k - 1);
            upd(best.first + h[v] + j + k, best.second * c[v]);
        }
    }
    cout << bestD << endl << bestCnt << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zespoly to przedzialy, wiec "razem z y" zabrania ciec miedzy x i y, a "nie z y" wymaga ciecia miedzy nimi.
// 2. Wymagania "razem" daja przedzial [L_x, R_x], ktory musi lezec w zespole x. Z wymagan "nie razem" liczy sie najblizszy wrog z lewej (P_x) i z prawej (Q_x).
// 3. Pracownik x jest zadowolony wtedy i tylko wtedy, gdy jego zespol [s, e] spelnia P_x < s <= L_x oraz R_x <= e < Q_x.
// 4. dp: f[e] = max po s z f[s-1] + suma a_x zadowolonych w [s, e]. Zamiatamy po e; drzewo przedzialowe nad s trzyma f[s-1] + aktywne premie (dodaj na przedziale, maksimum, ustaw punkt).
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

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

int N;
vector<ll> mx, lz;
const ll NEG = -(1LL << 60);

void push(int v){
    if(lz[v]){
        for(int c : {2 * v, 2 * v + 1}){ mx[c] += lz[v]; lz[c] += lz[v]; }
        lz[v] = 0;
    }
}
void add(int v, int l, int r, int a, int b, ll x){
    if(b < l || r < a) return;
    if(a <= l && r <= b){ mx[v] += x; lz[v] += x; return; }
    push(v);
    int s = (l + r) / 2;
    add(2 * v, l, s, a, b, x);
    add(2 * v + 1, s + 1, r, a, b, x);
    mx[v] = max(mx[2 * v], mx[2 * v + 1]);
}
ll query(int v, int l, int r, int a, int b){
    if(b < l || r < a) return NEG;
    if(a <= l && r <= b) return mx[v];
    push(v);
    int s = (l + r) / 2;
    return max(query(2 * v, l, s, a, b), query(2 * v + 1, s + 1, r, a, b));
}
void setp(int v, int l, int r, int p, ll x){
    if(l == r){ mx[v] = x; return; }
    push(v);
    int s = (l + r) / 2;
    if(p <= s) setp(2 * v, l, s, p, x); else setp(2 * v + 1, s + 1, r, p, x);
    mx[v] = max(mx[2 * v], mx[2 * v + 1]);
}

void solve(){
    int n = rd(), m = rd();
    vector<ll> a(n + 1);
    for(int i = 1; i <= n; i++) a[i] = rd();
    vector<int> L(n + 1), R(n + 1), P(n + 1, 0), Q(n + 1, n + 1);
    for(int i = 1; i <= n; i++) L[i] = R[i] = i;
    for(int i = 0; i < m; i++){
        int t = rd(), x = rd(), y = rd();
        if(t == 1){ if(y < x) L[x] = min(L[x], y); else R[x] = max(R[x], y); }
        else{ if(y < x) P[x] = max(P[x], y); else Q[x] = min(Q[x], y); }
    }
    // premia a_x aktywna dla e w [R_x, Q_x - 1] na s w [P_x + 1, L_x]
    vector<vector<int>> addAt(n + 2), remAt(n + 2);
    for(int x = 1; x <= n; x++){
        if(P[x] + 1 > L[x] || R[x] > Q[x] - 1) continue;
        addAt[R[x]].pb(x);
        remAt[Q[x]].pb(x);
    }
    N = n;
    mx.assign(4 * n, NEG); lz.assign(4 * n, 0);
    setp(1, 1, n, 1, 0);
    ll f = 0;
    for(int e = 1; e <= n; e++){
        for(int x : remAt[e]) add(1, 1, n, P[x] + 1, L[x], -a[x]);
        for(int x : addAt[e]) add(1, 1, n, P[x] + 1, L[x], a[x]);
        f = query(1, 1, n, 1, e);
        if(e < n) setp(1, 1, n, e + 1, f);
    }
    cout << f << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

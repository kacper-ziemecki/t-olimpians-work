// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Nazwisko wezla drzewa przodkow to sklejenie nazwisk jego dwoch dzieci w dowolnej kolejnosci. Kazdy wezel odpowiada wiec wyrownanemu blokowi dlugosci 2^j, zarowno w zapisie przodkow, jak i w nazwisku.
// 2. Nazwisko jest mozliwe wtedy i tylko wtedy, gdy drzewo wyrownanych blokow nazwiska jest izomorficzne (z zamianami dzieci) z drzewem przodkow.
// 3. Postac kanoniczna: hasz wezla to hasz posortowanej pary haszy dzieci. Wystarczy porownac hasze korzeni.
// 4. Kazda zmiana litery poprawia n haszy na sciezce do korzenia.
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

typedef unsigned long long ull;

static char ibuf[1 << 16];
size_t ip = 0, ik = 0;
int gc(){
    if(ip == ik){ ik = fread(ibuf, 1, sizeof(ibuf), stdin); ip = 0; if(!ik) return -1; }
    return ibuf[ip++];
}
int rdi(){
    int c = gc(), x = 0;
    while(c < '0' || c > '9') c = gc();
    while(c >= '0' && c <= '9') x = x * 10 + c - '0', c = gc();
    return x;
}
int rdc(){
    int c = gc();
    while(c < 'a' || c > 'z') c = gc();
    return c;
}

ull mix(ull x){
    x += 0x9E3779B97F4A7C15ULL;
    x = (x ^ (x >> 30)) * 0xBF58476D1CE4E5B9ULL;
    x = (x ^ (x >> 27)) * 0x94D049BB133111EBULL;
    return x ^ (x >> 31);
}
// hasz pary nieuporzadkowanej
ull comb(ull a, ull b){
    if(a > b) swap(a, b);
    return mix(a ^ mix(b + 12345));
}

int N;
vector<ull> h[2]; // 0 - nazwisko, 1 - przodkowie
ull let[26];

void upd(int t, int i, int c){
    vector<ull>& H = h[t];
    i += N;
    H[i] = let[c - 'a'];
    for(i >>= 1; i; i >>= 1) H[i] = comb(H[2 * i], H[2 * i + 1]);
}

void solve(){
    int n = rdi(), q = rdi();
    N = 1 << n;
    for(int c = 0; c < 26; c++) let[c] = mix(1000 + c);
    for(int t = 0; t < 2; t++){
        h[t].assign(2 * N, 0);
        for(int i = 0; i < N; i++) h[t][N + i] = let[rdc() - 'a'];
        for(int i = N - 1; i >= 1; i--) h[t][i] = comb(h[t][2 * i], h[t][2 * i + 1]);
    }
    string out;
    out.reserve((size_t)(q + 1) * 4);
    auto ans = [&](){ out += (h[0][1] == h[1][1] ? "TAK\n" : "NIE\n"); };
    ans();
    while(q--){
        int t = rdi(), k = rdi(), c = rdc();
        upd(t - 1, k - 1, c);
        ans();
    }
    cout << out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

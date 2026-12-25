// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ukorzeniamy Bitade w liscie. Jesli dom u trafia na wiezowiec v, a rodzic u na sasiada p wiezowca v, to dzieci u musza trafic na rozne sasiady v inne niz p.
// 2. Taka sciezka nigdy nie zawraca, a w drzewie sciezka bez zawracania oddala sie od poczatku, wiec rozne galezie trafiaja w rozne czesci Bajtogrodu. Roznowartosciowosc jest wiec automatyczna.
// 3. Stan dp: (dom u, krawedz skierowana p->v Bajtogrodu). Stopnie sa najwyzej 3, wiec u ma najwyzej 2 dzieci, a v najwyzej 2 wolnych sasiadow.
// 4. Stanow jest n * 2(m-1), czyli okolo 18 mln; kazdy liczymy w czasie stalym.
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

void solve(){
    int n = rd(), m = rd();
    ull K = rd();
    vector<vector<int>> t1(n), t2(m);
    for(int i = 0; i < n - 1; i++){ int x = rd() - 1, y = rd() - 1; t1[x].pb(y); t1[y].pb(x); }
    for(int i = 0; i < m - 1; i++){ int x = rd() - 1, y = rd() - 1; t2[x].pb(y); t2[y].pb(x); }
    if(n == 1){ cout << m % K << endl; return; }
    // krawedz skierowana (v, j): wiezowiec v, ktorego "rodzicem" jest t2[v][j]
    vector<int> off(m + 1, 0);
    for(int v = 0; v < m; v++) off[v + 1] = off[v] + t2[v].size();
    int D = off[m];
    if(D == 0){ cout << 0 << endl; return; }
    // rev[(v,i)] = numer stanu (w, v) dla w = t2[v][i]
    vector<int> rev(D);
    for(int v = 0; v < m; v++)
        for(int i = 0; i < (int)t2[v].size(); i++){
            int w = t2[v][i];
            int p = find(t2[w].begin(), t2[w].end(), v) - t2[w].begin();
            rev[off[v] + i] = off[w] + p;
        }
    // korzen Bitady: dowolny lisc
    int r = 0;
    while(t1[r].size() != 1) r++;
    vector<int> ord = {r}, par(n, -1);
    for(int i = 0; i < (int)ord.size(); i++)
        for(int y : t1[ord[i]]) if(y != par[ord[i]]){ par[y] = ord[i]; ord.pb(y); }
    vector<unsigned> f((size_t)n * D);
    for(int idx = n - 1; idx >= 1; idx--){
        int u = ord[idx];
        vector<unsigned*> ch;
        for(int y : t1[u]) if(y != par[u]) ch.pb(&f[(size_t)y * D]);
        unsigned* F = &f[(size_t)u * D];
        for(int v = 0; v < m; v++){
            int d = t2[v].size();
            const int* R = &rev[off[v]];
            for(int j = 0; j < d; j++){
                // wolni sasiedzi v (bez rodzica t2[v][j])
                int s[3], c = 0;
                for(int i = 0; i < d; i++) if(i != j) s[c++] = R[i];
                ull val = 0;
                if(ch.empty()) val = 1;
                else if(ch.size() == 1){ for(int i = 0; i < c; i++) val += ch[0][s[i]]; }
                else if(c == 2) val = (ull)ch[0][s[0]] * ch[1][s[1]] + (ull)ch[0][s[1]] * ch[1][s[0]];
                F[off[v] + j] = val % K;
            }
        }
    }
    // jedyne dziecko korzenia moze trafic na dowolna krawedz skierowana
    unsigned* C = &f[(size_t)ord[1] * D];
    ull ans = 0;
    for(int e = 0; e < D; e++) ans += C[e];
    cout << ans % K << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

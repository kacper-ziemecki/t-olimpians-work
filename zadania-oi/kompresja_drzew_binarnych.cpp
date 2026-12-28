// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Licza sie tylko liczby c[d] lisci na kazdej glebokosci. Drzewo po kompresji o L lisciach ma 2L-1 wezlow.
// 2. Kazde kompresowane poddrzewo ma liscie na glebokosciach d, d+1 (typ d). Liscie z glebokosci d dzielimy: u[d] idzie do typu d, a c[d]-u[d] do typu d-1.
// 3. W typie d mamy wage T = 2u[d] + (c[d+1]-u[d+1]) w jednostkach 2^-(d+1), a jedno poddrzewo to potega dwojki,
//    wiec najmniej poddrzew to liczba jedynek w zapisie binarnym T.
// 4. Dp od najglebszych: f_d(u) = min po v z f_{d+1}(v) + popcount(2u + c[d+1] - v).
// 5. popcount(w) to najmniejsza liczba poteg dwojki o sumie w, wiec zamiast petli po v robimy plecak: g(z) = min(f_{d+1}(z), g(z-2^i)+1).
//    Razem O(n log n), bo suma c[d] = n.
// 6. Dowolne poddrzewa o sumie wag 1, ulozone wedlug glebokosci korzeni, tworza poprawne drzewo.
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
    int n=rd();
    vector<int> c(n+2,0);
    for(int i=0;i<n;i++) c[rd()]++;
    int lo=0,hi=n;
    while(!c[lo]) lo++;
    while(!c[hi]) hi--;
    // f_d zapisane w jednej tablicy od pozycji st[d]
    vector<int> st(n+3,0);
    for(int d=lo;d<=hi+1;d++) st[d+1]=st[d]+c[d]+1;
    vector<int> f(st[hi+2]),g;
    f[st[hi+1]]=0;
    for(int d=hi;d>=lo;d--){
        int k=c[d+1];
        g.assign(2*c[d]+k+1,INT_MAX);
        for(int z=0;z<(int)g.size();z++){
            if(z<=k) g[z]=f[st[d+1]+z];
            for(int p=1;p<=z;p*=2) g[z]=min(g[z],g[z-p]+1);
        }
        for(int u=0;u<=c[d];u++) f[st[d]+u]=g[2*u+k];
    }
    int L=f[st[lo]+c[lo]];
    // odtworzenie: czesci (glebokosc korzenia, glebokosc d, liczba lisci na d, liczba lisci na d+1)
    vector<array<int,4>> part;
    int u=c[lo];
    for(int d=lo;d<=hi;d++){
        int k=c[d+1],v=0;
        while(f[st[d+1]+v]+__builtin_popcount(2*u+k-v)!=f[st[d]+u]) v++;
        int x=u,t=2*u+k-v;                   // x lisci na glebokosci d, reszta na d+1
        for(int b=0;t>>b;b++) if(t>>b&1){
            int a=b ? min(x,1<<(b-1)) : 0;
            x-=a;
            part.pb({d+1-b,d,a,(1<<b)-2*a});
        }
        u=v;
    }
    sort(part.begin(),part.end());
    cout << 2*L-1 << '\n';
    bool first=true;
    auto put=[&](int d,int k){
        while(k--){
            if(!first) cout << ' ';
            first=false;
            cout << d;
        }
    };
    for(auto [r,d,a,b]:part) put(d,a), put(d+1,b);
    cout << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

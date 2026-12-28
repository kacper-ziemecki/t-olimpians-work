// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. W[d][u][v] - liczba wszystkich tras dlugosci d; liczymy ja dla d<=50 mnozac przez macierz sasiedztwa.
// 2. Odejmujemy zle trasy wedlug miejsca ostatniej lub pierwszej wizyty (dla ustalonych u, v):
//    A[d] (z u do v, u tylko na poczatku) = W[d][u][v] - suma W[i][u][u]*A[d-i],
//    B[d] (z v do u, u tylko na koncu) = W[d][v][u] - suma B[i]*W[d-i][u][u],
//    C[d] (z v do v bez wizyty w u) = W[d][v][v] - suma B[i]*W[d-i][u][v].
// 3. Wynik R[d] (z u do v, oba tylko na koncach) = A[d] - suma R[i]*C[d-i].
// 4. Liczymy to z gory dla wszystkich par w O(n^2 * 50^2), a zapytania odczytujemy z tablicy.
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

const int D=51;
int n,m;
ll z;
ull LIM;  // wielokrotnosc z*z, zeby rzadko dzielic
vector<vector<int>> W[D],R[D];

inline void mac(ull& s,unsigned a,unsigned b){
    s+=(ull)a*b;
    if(s>=LIM) s-=LIM;
}

void solve(){
    n=rd(),m=rd(),z=rd();
    vector<vector<int>> in(n);  // poprzednicy
    while(m--){
        int a=rd()-1,b=rd()-1;
        in[b].pb(a);
    }
    for(int d=0;d<D;d++) W[d]=R[d]=vector<vector<int>>(n,vector<int>(n));
    for(int i=0;i<n;i++) W[0][i][i]=1;
    for(int d=1;d<D;d++) for(int u=0;u<n;u++) for(int v=0;v<n;v++){
        ll s=0;
        for(int x:in[v]) s+=W[d-1][u][x];
        W[d][u][v]=s%z;
    }
    LIM=8ULL*z*z;
    unsigned A[D]={},B[D]={},C[D]={},T[D]={},uu[D],uv[D],vu[D],vv[D];
    for(int u=0;u<n;u++) for(int v=0;v<n;v++) if(u!=v){
        for(int d=0;d<D;d++) uu[d]=W[d][u][u], uv[d]=W[d][u][v], vu[d]=W[d][v][u], vv[d]=W[d][v][v];
        for(int d=1;d<D;d++){
            ull a=0,b=0,c=0,r=0;
            for(int i=1;i<d;i++){
                mac(a,uu[i],A[d-i]);
                mac(b,B[i],uu[d-i]);
                mac(c,B[i],uv[d-i]);
            }
            A[d]=(uv[d]+z-a%z)%z;
            B[d]=(vu[d]+z-b%z)%z;
            C[d]=(vv[d]+z-c%z)%z;
            for(int i=1;i<d;i++) mac(r,T[i],C[d-i]);
            T[d]=(A[d]+z-r%z)%z;
            R[d][u][v]=T[d];
        }
    }
    int q=rd();
    string out;
    while(q--){
        int u=rd()-1,v=rd()-1,d=rd();
        out+=to_string(R[d][u][v])+'\n';
    }
    cout<<out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

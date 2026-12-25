// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wysokosci tylko rosna, wiec kazde drzewo dojrzewa dokladnie raz.
// 2. Drzewo przedzialowe trzyma, ile bajtymetrow brakuje niedojrzalym drzewom: podlanie to odjecie 1 na przedziale.
// 3. Gdy minimum w korzeniu spadnie do 0, schodzimy do takich drzew, oznaczamy je jako dojrzale (brakuje "nieskonczonosc")
//    i dopisujemy do drzewa Fenwicka. Razem O((n+q) log n).
// 4. Pytanie to suma na przedziale w drzewie Fenwicka.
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

// przestrzen bez nazwy: brak kolizji ze zmiennymi programu oceniajacego
namespace{
const int N=300005,INF=2e9;
int n,mn[4*N],lz[4*N],bit[N];

void build(int v,int l,int r,int k,int* D){
    if(l==r){ mn[v]=max(0,k-D[l]); return; }
    int m=(l+r)/2;
    build(2*v,l,m,k,D), build(2*v+1,m+1,r,k,D);
    mn[v]=min(mn[2*v],mn[2*v+1]);
}
// mn[v] zawiera juz lz[v], a lz[v] czeka na dzieci
void push(int v){
    for(int u:{2*v,2*v+1}) mn[u]-=lz[v], lz[u]+=lz[v];
    lz[v]=0;
}
void water(int v,int l,int r,int a,int b){
    if(b<l || r<a) return;
    if(a<=l && r<=b){ mn[v]--, lz[v]++; return; }
    push(v);
    int m=(l+r)/2;
    water(2*v,l,m,a,b), water(2*v+1,m+1,r,a,b);
    mn[v]=min(mn[2*v],mn[2*v+1]);
}
// przenosi drzewa, ktorym nic nie brakuje, do drzewa Fenwicka
void ripen(int v,int l,int r){
    if(mn[v]>0) return;
    if(l==r){
        mn[v]=INF;
        for(int i=l+1;i<=n;i+=i&-i) bit[i]++;
        return;
    }
    push(v);
    int m=(l+r)/2;
    ripen(2*v,l,m), ripen(2*v+1,m+1,r);
    mn[v]=min(mn[2*v],mn[2*v+1]);
}
}

void inicjuj(int n_,int k,int* D){
    n=n_;
    build(1,0,n-1,k,D);
    ripen(1,0,n-1);
}
void podlej(int a,int b){
    water(1,0,n-1,a,b);
    ripen(1,0,n-1);
}
int dojrzale(int a,int b){
    int res=0;
    for(int i=b+1;i;i-=i&-i) res+=bit[i];
    for(int i=a;i;i-=i&-i) res-=bit[i];
    return res;
}

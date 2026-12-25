// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Idziemy od konca. Niech W = liczba permutacji multizbioru sufiksu. Po dolozeniu elementu a (ktory
//    wystepuje teraz c razy w sufiksie dlugosci d): W = W*d/c.
// 2. Mniejszych permutacji, ktore roznia sie pierwszy raz na tej pozycji, jest
//    (nowe W)*(ile mniejszych od a w sufiksie)/d = (stare W)*mniejsze/c.
// 3. m nie musi byc pierwsze, wiec nie kazde c ma odwrotnosc. Trzymamy W jako czesc wzglednie pierwsza z m
//    (tu dzielimy odwrotnoscia z rozszerzonego Euklidesa) oraz wykladniki liczb pierwszych dzielacych m.
// 4. Liczbe mniejszych elementow daje drzewo Fenwicka.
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
int n,a[300005],t[300005],c[300005],inv[300005];
ll m;
vector<int> pr;                            // dzielniki pierwsze m (tylko <=n sa potrzebne)
vector<vector<int>> pw;                    // ich potegi modulo m
int e[10];                                 // wykladniki w W

// odwrotnosc x modulo m (x wzglednie pierwsze z m)
ll inverse(ll x){
    ll r0=m,r1=x%m,s0=0,s1=1;
    while(r1){
        ll q=r0/r1;
        ll r=r0-q*r1; r0=r1; r1=r;
        ll s=s0-q*s1; s0=s1; s1=s;
    }
    return (s0%m+m)%m;
}
// wyciaga z x dzielniki pierwsze m, dodajac ich wykladniki (razy sg) do tablicy w
int strip(int x,int *w,int sg){
    for(size_t i=0;i<pr.size();i++) while(x%pr[i]==0) x/=pr[i], w[i]+=sg;
    return x;
}

void solve(){
    cin >> n >> m;
    ll x=m;
    for(int p=2;(ll)p*p<=x;p++) if(x%p==0){
        if(p<=n) pr.pb(p);
        while(x%p==0) x/=p;
    }
    if(x>1 && x<=n) pr.pb(x);
    for(int p:pr){
        vector<int> v(n/(p-1)+40,1%m);
        for(size_t i=1;i<v.size();i++) v[i]=(ll)v[i-1]*p%m;
        pw.pb(v);
    }
    for(int i=1;i<=n;i++) cin >> a[i];
    ll W=1%m,res=1;
    for(int i=n,d=1;i>=1;i--,d++){
        int v=a[i],k=++c[v],less=0;
        for(int j=v-1;j;j-=j&-j) less+=t[j];
        for(int j=v;j<=300000;j+=j&-j) t[j]++;
        // stare W podzielone przez k
        int rest=strip(k,e,-1);
        if(!inv[k]) inv[k]=inverse(rest);
        W=W*inv[k]%m;
        if(less){
            int f[10];
            copy(e,e+10,f);
            ll y=W*strip(less,f,1)%m;
            for(size_t j=0;j<pr.size();j++) y=y*pw[j][f[j]]%m;
            res+=y;
        }
        W=W*strip(d,e,1)%m;
    }
    cout << res%m << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

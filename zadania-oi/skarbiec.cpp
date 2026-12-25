// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Z wyniku wazenia znamy liczbe plikow polozonych z falszywego stosu: waga - 100*(suma plikow).
// 2. Przy W wazeniach stos dostaje kod - wektor W liczb z zakresu 0..a_i; kody musza byc rozne.
// 3. Stosy posortowane rosnaco: i-ty (od 1) musi spelniac i <= (a_i+1)^W. To warunek konieczny i wystarczajacy, wiec W to najmniejsza taka liczba.
// 4. Kody rozdajemy w kolejnosci rosnacego maksimum: t-ty wektor (od 0) ma maksimum m, gdzie m^W <= t < (m+1)^W, wiec miesci sie w a_i.
// 5. Wektor o maksimum m wyznaczamy z numeru: wybieramy pierwsza pozycje j z wartoscia m (przed nia liczby < m, za nia <= m).
#include<bits/stdc++.h>
#include "skalib.h"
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

void solve(){
    vector<int> a=inicjuj();
    int n=a.size();
    if(n==1){ odpowiedz(1); return; }
    vector<int> o(n);
    iota(o.begin(),o.end(),0);
    sort(o.begin(),o.end(),[&](int x,int y){ return a[x]<a[y]; });
    // potega obcieta do 10^13
    auto pw=[](ll x,int k){
        ll r=1;
        while(k--) r=min(r*x,10000000000000LL);
        return r;
    };
    int W=1;
    for(int i=0;i<n;i++) while(pw((ll)a[o[i]]+1,W)<i+1) W++;
    vector<vector<int>> p(W,vector<int>(n,0));
    vector<ll> sz(W);                        // ile wektorow ma pierwsze m na pozycji j
    ll m=0,nxt=1,from=0;                     // numery from..nxt-1 maja maksimum m
    auto shell=[&](){ for(int j=0;j<W;j++) sz[j]=pw(m,j)*pw(m+1,W-1-j); };
    shell();
    for(ll t=0;t<n;t++){
        if(t==nxt) m++, from=nxt, nxt=pw(m+1,W), shell();
        ll k=t-from;
        int j=0;
        while(k>=sz[j]) k-=sz[j++];
        for(int i=0;i<W;i++){
            if(i==j){ p[i][o[t]]=m; continue; }
            int base=i<j ? m : m+1;
            p[i][o[t]]=k%base;
            k/=base;
        }
    }
    vector<bool> ok(n,true);
    for(int i=0;i<W;i++){
        ll s=0;
        for(int x:p[i]) s+=x;
        ll r=waz(p[i])-100*s;                // pliki z falszywego stosu
        for(int j=0;j<n;j++) if(p[i][j]!=r) ok[j]=false;
    }
    odpowiedz(find(ok.begin(),ok.end(),true)-ok.begin()+1);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Odleglosc skoczka dla roznic a>=b to k = max(ceil(a/2), ceil((a+b)/3)), podniesione o 1, gdy ma zla parzystosc (a+b).
//    Wyjatki: (1,0) -> 3, (2,2) -> 4, (1,1) od pola w rogu -> 4, a na planszy 4x4 miedzy sasiednimi rogami -> 5.
// 2. Pytania o trzy rogi zostawiaja najwyzej kilkanascie mozliwych pol (sprawdzone dla wielu n).
// 3. Pozostale 3 pytania dobieramy przeszukujac pola w poblizu kandydatow: pytanie jest dobre, gdy kazda grupe
//    kandydatow z ta sama odpowiedzia da sie rozroznic pozostalymi pytaniami.
// 4. Tylko dla n=5 i n=7 rogi nie wystarczaja - tam zaczynamy od innych, dobranych wczesniej pol.
#include<bits/stdc++.h>
#include "skolib.h"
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

typedef pair<int,int> pii;

int n;

bool corner(pii p){ return (p.first==1 || p.first==n) && (p.second==1 || p.second==n); }

int dist(pii p,pii q){ // odleglosc skoczka na planszy n x n
    int a=abs(p.first-q.first),b=abs(p.second-q.second);
    if(a<b) swap(a,b);
    if(a==1 && b==0) return 3;
    if(a==2 && b==2) return 4;
    if(a==1 && b==1) return corner(p) || corner(q)?4:2;
    if(n==4 && a==3 && b==0 && corner(p) && corner(q)) return 5;
    int k=max((a+1)/2,(a+b+2)/3);
    return k+((k+a+b)&1);
}

bool find(const vector<pii>&c,int k,pii &best){ // czy k pytan wystarczy; best - pierwsze z nich
    if(c.size()==1) return 1;
    if(k==0) return 0;
    vector<pii>pool; // pola w poblizu kandydatow
    for(auto [x,y]:c)
        for(int a=max(1,x-3);a<=min(n,x+3);a++)
            for(int b=max(1,y-3);b<=min(n,y+3);b++) pool.pb({a,b});
    sort(pool.begin(),pool.end());
    pool.erase(unique(pool.begin(),pool.end()),pool.end());
    vector<pair<int,pii>>order; // (najwieksza grupa, pytanie)
    for(pii q:pool){
        map<int,int>cnt;
        int mx=0;
        for(pii p:c) mx=max(mx,++cnt[dist(q,p)]);
        if(mx==1){ best=q; return 1; }
        order.pb({mx,q});
    }
    if(k==1) return 0;
    sort(order.begin(),order.end());
    for(auto &o:order){
        map<int,vector<pii>>gr;
        for(pii p:c) gr[dist(o.second,p)].pb(p);
        bool ok=1;
        pii tmp;
        for(auto &g:gr) if(!find(g.second,k-1,tmp)){ ok=0; break; }
        if(ok){ best=o.second; return 1; }
    }
    return 0;
}

void solve(){
    n=daj_n();
    vector<pii>start={{1,1},{n,1},{1,n}};
    if(n==5) start={{2,3},{3,5},{2,4}};
    if(n==7) start={{4,2},{4,7},{3,7}};
    vector<int>res;
    for(pii q:start) res.pb(pytanie(q.first,q.second));
    vector<pii>c; // pola zgodne z odpowiedziami
    for(int x=1;x<=n;x++) for(int y=1;y<=n;y++){
        bool ok=1;
        for(int i=0;i<3;i++) ok&=dist(start[i],{x,y})==res[i];
        if(ok) c.pb({x,y});
    }
    for(int k=3;c.size()>1;k--){
        pii q=c[0];
        find(c,k,q);
        int d=pytanie(q.first,q.second);
        vector<pii>nc;
        for(pii p:c) if(dist(q,p)==d) nc.pb(p);
        c=nc;
    }
    odpowiedz(c[0].first,c[0].second);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

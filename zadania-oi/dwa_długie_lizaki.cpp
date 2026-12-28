// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dla ustalonej dlugosci L mozliwe zawartosci truskawkowe fragmentow jednego lizaka tworza caly
//    przedzial [lo(L),hi(L)] (przesuniecie o 1 cm zmienia je co najwyzej o 1). Szukamy
//    najwiekszego L, dla ktorego przedzialy obu lizakow sie przecinaja.
// 2. Fragmenty miedzy granicami segmentow daja O(m^2) par (dlugosc l, zawartosc t). Wystarczaja
//    one do opisania hi: hi(L) = max( max t po l<=L, L + max(t-l) po l>=L ), a symetrycznie
//    lo(L) = min( min t po l>=L, L + min(t-l) po l<=L ). To sa maksima prefiksowe i sufiksowe.
// 3. Miedzy kolejnymi dlugosciami l z obu lizakow te cztery wartosci sa stale, a warunek
//    lo_1 <= hi_2 zawodzi tylko na jednym przedziale.
//    Idziemy od najwiekszych L i w kazdym kawalku wyznaczamy najwieksze dobre L w O(1).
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

typedef pair<int,int> pii;

struct Stick{
    vector<pii> e;                // (dlugosc, zawartosc truskawkowa) fragmentow
    vector<int> pmax,pmin,smax,smin;
    // wartosci dla biezacego kawalka: hi=max(a,b+L), lo=min(c+L,d)
    int a,b,c,d;

    void read(){
        int m;
        cin>>m;
        vector<pii> s={{0,0}};
        while(m--){
            char t;
            int x;
            cin>>t>>x;
            s.pb({s.back().first+x,s.back().second+(t=='T' ? x : 0)});
        }
        e.pb({0,0});
        for(size_t i=0;i<s.size();i++)
            for(size_t j=0;j<i;j++) e.pb({s[i].first-s[j].first,s[i].second-s[j].second});
        sort(e.begin(),e.end());
        int n=e.size();
        pmax.resize(n); pmin=smax=smin=pmax;
        for(int i=0;i<n;i++){
            pmax[i]=max(i ? pmax[i-1] : INT_MIN,e[i].second);
            pmin[i]=min(i ? pmin[i-1] : INT_MAX,e[i].second-e[i].first);
        }
        for(int i=n-1;i>=0;i--){
            smax[i]=max(i+1<n ? smax[i+1] : INT_MIN,e[i].second-e[i].first);
            smin[i]=min(i+1<n ? smin[i+1] : INT_MAX,e[i].second);
        }
    }
    // kawalek [x,y] miedzy sasiednimi dlugosciami
    void set(int x,int y){
        int i=upper_bound(e.begin(),e.end(),pii(x,INT_MAX))-e.begin()-1;
        int j=lower_bound(e.begin(),e.end(),pii(y,-1))-e.begin();
        a=pmax[i]; b=smax[j]; c=pmin[i]; d=smin[j];
    }
};

void solve(){
    Stick s[2];
    s[0].read();
    s[1].read();
    int top=min(s[0].e.back().first,s[1].e.back().first);
    vector<int> len;
    for(auto &t:s) for(auto &x:t.e) if(x.first<=top) len.pb(x.first);
    sort(len.begin(),len.end());
    len.erase(unique(len.begin(),len.end()),len.end());
    for(int i=len.size()-1;i;i--){
        int x=len[i-1],y=len[i],l=y;
        for(auto &t:s) t.set(x,y);
        bool change=true;
        while(change && l>=x){
            change=false;
            for(int u=0;u<2;u++){
                Stick &p=s[u],&q=s[1-u];
                // lo lizaka p za duze wzgledem hi lizaka q: schodzimy pod zly przedzial
                if(min(p.c+l,p.d)>max(q.a,q.b+l)) l=q.a-p.c, change=true;
            }
        }
        if(l>=x){ cout<<l<<endl; return; }
    }
    cout<<0<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

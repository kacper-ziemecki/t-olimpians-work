// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Maksymalizujemy d(x) + d(y) - d(NWD(x,y)), gdzie d to liczba dzielnikow.
// 2. Niech D = najwieksze d(v) dla v <= n. Jesli mamy pare o wyniku V, to w lepszej parze obie liczby maja d >= V - D.
// 3. Liczb o tak duzej liczbie dzielnikow jest tylko kilka tysiecy; maja one same male dzielniki pierwsze, wiec generujemy je rekurencyjnie
//    (z obcieciem: rekordowa liczba dzielnikow reszty; rekordy maja nierosnace wykladniki, wiec latwo je policzyc).
// 4. Startujemy z progiem 0.75*D, a jesli znaleziony wynik daje nizszy prog V - D, powtarzamy z nim - wtedy wynik jest na pewno optymalny.
// 5. Pary przegladamy od najwiekszych d i przerywamy, gdy d(x)+d(y) nie przebija wyniku. NWD liczymy z wykladnikow: to ich minima.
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

const int P[20]={2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71};
struct num{ int d; ll v; array<signed char,20> e; };
ll n;
int thr;                                     // minimalna liczba dzielnikow kandydata
vector<num> c;
vector<pair<ll,int>> rec[20];                // rekordy: (najmniejsza liczba, ile dzielnikow) z czynnikow od P[i]

// iloczyny o nierosnacych wykladnikach (to one daja rekordy)
void mono(int i,ll v,int d,int mx,vector<pair<ll,int>> &r){
    r.pb({v,d});
    if(i==20) return;
    for(int e=1;e<=mx && v<=n/P[i];e++) v*=P[i], mono(i+1,v,d*(e+1),e,r);
}

// najwiecej dzielnikow liczby <= lim z czynnikami P[i], P[i+1], ...
int ub(int i,ll lim){ return prev(upper_bound(rec[i].begin(),rec[i].end(),make_pair(lim,INT_MAX)))->second; }

void gen(int i,ll lim,num &x){
    if(i==20 || lim<P[i]){
        if(x.d>=thr) c.pb(x);
        return;
    }
    if((ll)x.d*ub(i,lim)<thr) return;
    num y=x;
    for(int e=0;lim;e++,lim/=P[i]){
        y.e[i]=e;
        y.d=x.d*(e+1);
        gen(i+1,lim,y);
        y.v*=P[i];
    }
}

void solve(){
    cin >> n;
    for(int i=0;i<20;i++){
        vector<pair<ll,int>> r;
        mono(i,1,1,60,r);
        sort(r.begin(),r.end());
        for(auto x:r) if(rec[i].empty() || x.second>rec[i].back().second) rec[i].pb(x);
    }
    int D=ub(0,n);                           // rekord liczby dzielnikow
    thr=max(1,D*3/4);
    while(true){
        c.clear();
        num x;
        x.d=1;
        x.v=1;
        x.e.fill(0);
        gen(0,n,x);
        sort(c.begin(),c.end(),[](const num &a,const num &b){ return a.d>b.d; });
        int best=c[0].d;
        ll a=c[0].v,b=c[0].v;
        for(size_t i=0;i<c.size() && 2*c[i].d>best;i++)
            for(size_t j=i+1;j<c.size() && c[i].d+c[j].d>best;j++){
                int g=1;
                for(int t=0;t<20;t++) g*=1+min(c[i].e[t],c[j].e[t]);
                int val=c[i].d+c[j].d-g;
                if(val>best) best=val, a=c[i].v, b=c[j].v;
            }
        if(best-D<thr && thr>1){ thr=max(1,best-D); continue; }
        cout << best << '\n' << a << ' ' << b << '\n';
        return;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

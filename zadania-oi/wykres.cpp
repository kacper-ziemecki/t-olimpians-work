// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Szukamy binarnie promienia r: zachlannie bierzemy najdluzsze fragmenty, ktore mieszcza sie w kole o promieniu r,
//    i sprawdzamy, czy wystarczy m fragmentow.
// 2. Najmniejsze kolo zawierajace punkty liczymy algorytmem losowym w oczekiwanym czasie liniowym.
// 3. Najdluzszy fragment znajdujemy, podwajajac dlugosc, a potem binarnie: O(L log L) dla fragmentu dlugosci L.
// 4. W trakcie budowy kola promien jest zawsze ograniczeniem dolnym wyniku, wiec przerywamy, gdy przekroczy r.
// 5. Najmniejszy z odrzuconych promieni podnosi dolna granice szukania, a najwiekszy uzyty obniza gorna.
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

typedef long double ld;
const int N=100005;
struct P{ double x,y; } p[N],q[N];
struct Circle{ ld x,y,r; };
int n,m;

ld dist(const Circle& c,const P& a){ return sqrtl((c.x-a.x)*(c.x-a.x)+(c.y-a.y)*(c.y-a.y)); }

Circle two(const P& a,const P& b){
    Circle c={(a.x+b.x)/2,(a.y+b.y)/2,0};
    c.r=dist(c,a);
    return c;
}

Circle three(const P& a,const P& b,const P& d){
    ld bx=b.x-a.x,by=b.y-a.y,dx=d.x-a.x,dy=d.y-a.y,w=2*(bx*dy-by*dx);
    if(w==0) return {0,0,1e18};
    ld s=bx*bx+by*by,t=dx*dx+dy*dy,x=(dy*s-by*t)/w,y=(bx*t-dx*s)/w;
    return {a.x+x,a.y+y,sqrtl(x*x+y*y)};
}

// najmniejsze kolo dla p[s..e), przerwane po przekroczeniu promienia lim
Circle cover(int s,int e,ld lim){
    const ld eps=1e-8;
    int k=e-s;
    copy(p+s,p+e,q);
    static unsigned seed=712367;
    Circle c={q[0].x,q[0].y,0};
    for(int i=0;i<k;i++){
        seed=seed*1664525u+1013904223u;   // mieszamy punkty na biezaco
        swap(q[i],q[i+(seed>>8)%(k-i)]);
        if(!i) c={q[0].x,q[0].y,0};
        if(dist(c,q[i])<=c.r+eps) continue;
        c={q[i].x,q[i].y,0};
        for(int j=0;j<i;j++) if(dist(c,q[j])>c.r+eps){
            c=two(q[i],q[j]);
            if(c.r>lim) return c;
            for(int t=0;t<j;t++) if(dist(c,q[t])>c.r+eps){
                c=three(q[i],q[j],q[t]);
                if(c.r>lim) return c;
            }
        }
    }
    return c;
}

void solve(){
    n=rd();
    m=rd();
    for(int i=0;i<n;i++) p[i].x=rd(), p[i].y=rd();
    vector<Circle> best={cover(0,n,1e18)},cur;
    ld lo=0,hi=best[0].r;
    while(hi-lo>2e-7){
        ld r=(lo+hi)/2,rej=1e18,used=0;
        cur.clear();
        int s=0;
        while(s<n && (int)cur.size()<m){
            Circle good={p[s].x,p[s].y,0};
            int ok=1,bad=n-s+1;            // dlugosc na pewno dobra i na pewno za duza
            while(bad-ok>1){
                int len= bad==n-s+1 ? min(2*ok,n-s) : (ok+bad)/2;
                Circle c=cover(s,s+len,r);
                if(c.r<=r) ok=len, good=c;
                else bad=len, rej=min(rej,c.r);
            }
            cur.pb(good);
            used=max(used,good.r);
            s+=ok;
        }
        if(s==n) best=cur, hi=used;
        else lo=max(r,min(rej,hi));
    }
    cout<<fixed<<setprecision(9)<<hi<<'\n'<<best.size()<<'\n';
    for(auto& c:best) cout<<c.x<<' '<<c.y<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

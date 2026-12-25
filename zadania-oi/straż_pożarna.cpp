// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Odbicia i zamiana osi sprowadzaja kazde zapytanie do x1<=x2, y1<=y2, dx>=dy (dx=x2-x1, dy=y2-y1).
// 2. Zabytki blizsze pierwszemu posterunkowi (S=x1+x2, U=S+y1+y2):
//    - dla y<=y1: 2x < S+dy,
//    - dla y1<y<y2: 2(x+y) < U,
//    - dla y>=y2: 2x < S-dy (a gdy dx==dy, to zaden).
//    Dla drugiego posterunku nierownosci sa odwrotne (przy dx==dy puste jest y<=y1).
// 3. Zostaja zapytania "ile punktow ma klucz < T i y <= Y", gdzie klucz to 2x albo 2(x+y).
// 4. Odpowiadamy offline: zamiatamy po kluczu i trzymamy drzewo Fenwicka po y.
// 5. Sa 4 uklady wspolrzednych (zamiana osi, odbicie y) - kazdy liczymy osobno. Razem O((z+p) log z).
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
typedef pair<int,int> pii;
typedef pair<ll,ll> pll;

// szybkie wczytywanie liczb calkowitych
inline int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && c!='-' && (c<'0' || c>'9')) c=g();
    if(c=='-') neg=true, c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

const int N=100005;
struct Query{ ll t; int y,id; };            // klucz<t, ranga y<=y, id = 4*numer + 2*strona + (czy odjac)
int z,p,res[N][2],bit[N];

// odpowiada na zapytania z listy q dla punktow (klucz, ranga y)
void sweep(vector<pll>& key,vector<Query>& q){
    sort(key.begin(),key.end());
    sort(q.begin(),q.end(),[](const Query& a,const Query& b){ return a.t<b.t; });
    fill(bit,bit+z+1,0);
    int i=0;
    for(auto& e:q){
        while(i<z && key[i].first<e.t){
            for(int j=key[i].second;j<=z;j+=j&-j) bit[j]++;
            i++;
        }
        int s=0;
        for(int j=e.y;j;j-=j&-j) s+=bit[j];
        res[e.id>>2][e.id>>1&1]+=(e.id&1) ? -s : s;
    }
}

void solve(){
    rd(); rd();
    z=rd(); p=rd();
    vector<pii> pts(z);
    for(auto& a:pts) a.first=rd(), a.second=rd();
    vector<array<int,4>> qs(p);
    vector<char> group(p),sw(p);
    for(int i=0;i<p;i++){
        auto& [a,b,c,d]=qs[i];
        a=rd(); b=rd(); c=rd(); d=rd();
        if(abs(a-c)<abs(b-d)) swap(a,b), swap(c,d), group[i]=1;   // zamiana osi
        if(a>c) swap(a,c), swap(b,d), sw[i]=1;                    // zamiana posterunkow
        if(b>d) b=-b, d=-d, group[i]+=2;                          // odbicie y
    }
    for(int g=0;g<4;g++){
        auto cur=pts;
        for(auto& a:cur){
            if(g&1) swap(a.first,a.second);
            if(g&2) a.second=-a.second;
        }
        vector<int> ys;
        for(auto& a:cur) ys.pb(a.second);
        sort(ys.begin(),ys.end());
        auto upto=[&](int y){ return int(upper_bound(ys.begin(),ys.end(),y)-ys.begin()); };
        vector<Query> qx,qu;
        for(int i=0;i<p;i++) if(group[i]==g){
            auto [x1,y1,x2,y2]=qs[i];
            ll dx=x2-x1,dy=y2-y1,S=(ll)x1+x2,U=S+y1+y2;
            int lo=upto(y1),hi=upto(max(y2-1,y1)),A=4*i,B=4*i+2;
            // pierwszy posterunek
            qx.pb({S+dy,lo,A});
            qu.pb({U,hi,A});
            qu.pb({U,lo,A+1});
            if(dx>dy) qx.pb({S-dy,z,A}), qx.pb({S-dy,hi,A+1});
            // drugi posterunek: wszystkie w pasie minus te z kluczem <= progu
            res[i][1]+=z-lo;
            qx.pb({S-dy+1,z,B+1});
            qx.pb({S-dy+1,hi,B});
            qu.pb({U+1,hi,B+1});
            qu.pb({U+1,lo,B});
            if(dx>dy) res[i][1]+=lo, qx.pb({S+dy+1,lo,B+1});
        }
        if(qx.empty()) continue;
        vector<pll> kx,ku;
        for(auto& a:cur){
            int r=lower_bound(ys.begin(),ys.end(),a.second)-ys.begin()+1;
            kx.pb({2LL*a.first,r});
            ku.pb({2LL*a.first+2LL*a.second,r});
        }
        sweep(kx,qx);
        sweep(ku,qu);
    }
    for(int i=0;i<p;i++){
        int a=res[i][0],b=res[i][1];
        if(sw[i]) swap(a,b);
        cout<<a<<' '<<b<<' '<<z-a-b<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

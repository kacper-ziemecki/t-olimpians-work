// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazda bezpieczna droga i-j (i<j) odcina od wyspy kawalek z miastami miedzy i a j. Wnetrza czesci wspolnej
//    tego, co zostaje po wszystkich odcieciach, zadna droga nie przecina, wiec trasa nie moze tam wejsc.
// 2. Brzeg tej czesci wspolnej sklada sie z bezpiecznych drog, wiec to on jest najkrotsza trasa.
// 3. Dla kazdego i wystarczy droga do najdalszego dostepnego j>i - odcina najwiecej.
// 4. Zostaje przeciecie n polplaszczyzn: sortujemy drogi po kacie (zgodnie z ruchem wskazowek zegara)
//    i trzymamy stos. Zaczynamy od drogi z miasta 1, a konczymy na drodze do miasta n.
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

const int N=100005,M=1000005;
typedef long double ld;
typedef pair<ld,ld> Pt;
struct Line{ int a,b; };                  // droga z miasta a do miasta b
int n,m,A[M],B[M],lst[M],st[N],mark[N];
pll p[N];

pll vec(const Line& l){ return {p[l.b].first-p[l.a].first, p[l.b].second-p[l.a].second}; }
ll cross(pll a,pll b){ return a.first*b.second-a.second*b.first; }
ll dot(pll a,pll b){ return a.first*b.first+a.second*b.second; }

Pt inter(const Line& k,const Line& l){
    pll d=vec(k),e=vec(l),w={p[l.a].first-p[k.a].first, p[l.a].second-p[k.a].second};
    ld t=(ld)cross(w,e)/cross(d,e);
    return {p[k.a].first+d.first*t, p[k.a].second+d.second*t};
}

// czy punkt lezy scisle po prawej stronie drogi (czyli nie jest odciety)
bool inside(const Line& l,Pt q){
    pll d=vec(l);
    return d.first*(q.second-p[l.a].second)-d.second*(q.first-p[l.a].first)<0;
}

void solve(){
    n=rd(); m=rd();
    for(int i=1;i<=n;i++) p[i].first=rd(), p[i].second=rd();
    // zakazane drogi pogrupowane po mniejszym koncu: lst[st[i]..st[i+1])
    for(int i=0;i<m;i++) A[i]=rd(), B[i]=rd(), st[A[i]]++;
    for(int i=1;i<=n+1;i++) st[i]+=st[i-1];
    for(int i=0;i<m;i++) lst[--st[A[i]]]=B[i];
    vector<Line> l;
    for(int i=1;i<n;i++){
        for(int t=st[i];t<st[i+1];t++) mark[lst[t]]=i;
        int j=n;
        while(j>i && mark[j]==i) j--;
        if(j>i) l.pb({i,j});
    }
    // kat liczony wzgledem kierunku 1->n, od najwiekszego
    pll base=vec({1,n});
    auto half=[&](pll v){
        ll c=cross(base,v);
        return c>0 || (c==0 && dot(base,v)>0);
    };
    sort(l.begin(),l.end(),[&](const Line& a,const Line& b){
        pll u=vec(a),v=vec(b);
        bool hu=half(u),hv=half(v);
        if(hu!=hv) return hu;
        ll c=cross(u,v);
        return c!=0 ? c<0 : a.a<b.a;
    });
    vector<Line> s;
    for(auto& x:l){
        if(s.empty()){
            if(x.a!=1) continue;          // pierwsza droga wychodzi z miasta 1
        }else{
            pll u=vec(s.back()),v=vec(x);
            if(cross(u,v)==0 && dot(u,v)>0){  // rownolegle: zostaje mocniej odcinajaca
                if(!inside(s.back(),Pt(p[x.a].first,p[x.a].second))) continue;
                s.pop_back();
            }
            while(s.size()>1 && !inside(x,inter(s[s.size()-2],s.back()))) s.pop_back();
        }
        s.pb(x);
        if(x.b==n) break;                 // ostatnia droga wchodzi do miasta n
    }
    Pt cur(p[1].first,p[1].second);
    ld res=0;
    for(int i=0;i<(int)s.size();i++){
        Pt q(p[n].first,p[n].second);
        if(i+1<(int)s.size()) q=inter(s[i],s[i+1]);
        res+=sqrtl((q.first-cur.first)*(q.first-cur.first)+(q.second-cur.second)*(q.second-cur.second));
        cur=q;
    }
    cout<<fixed<<setprecision(10)<<(double)res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

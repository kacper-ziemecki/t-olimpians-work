// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Lampa musi byc scisle po wewnetrznej stronie kazdej oswietlonej sciany (S).
// 2. Wszystkie S: pytamy, czy jadro wielokata ma niepuste wnetrze, czyli czy na prostej ktoregos boku zostaje odcinek
//    spelniajacy pozostale nierownosci.
// 3. Maksymalny ciag zaciemnionych scian od wierzcholka v do w to "przerwa". Za v swiatlo biegnie dalej az do w,
//    wiec lampa, v i w leza na jednej prostej, a lampa jest poza odcinkiem vw.
// 4. Sciany S i cieciwy vw musza tworzyc wielokat prosty: zaden bok nie moze przecinac cieciwy, a zaciemniony lancuch
//    musi lezec na zewnatrz (dodatnie pole miedzy lancuchem a cieciwa). To nie zalezy od polozenia lampy.
// 5. Jedna przerwa: zostaje przedzial na prostej (kazdy warunek jest liniowy). Co najmniej dwie: zadne trzy wierzcholki
//    nie sa wspolliniowe, wiec lampa jest przecieciem dwoch roznych prostych i wystarczy sprawdzic ten punkt.
// 6. Calosc liczymy dokladnie: potrzebny jest tylko znak a*b+c*d dla liczb do 10^10.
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
typedef pair<int,int> pii;
typedef pair<ll,ll> pll;

struct P{ ll x,y; };
P operator-(P a,P b){ return {a.x-b.x,a.y-b.y}; }
ll cross(P a,P b){ return a.x*b.y-a.y*b.x; }
ll dot(P a,P b){ return a.x*b.x+a.y*b.y; }

int n;
vector<P> p;
vector<char> lit;

// dokladny znak a*b+c*d: duze wartosci z long double, male z arytmetyki modulo 2^64
int sgn(ll a,ll b,ll c,ll d){
    long double x=(long double)a*b+(long double)c*d;
    if(fabsl(x)>1e18) return x>0 ? 1 : -1;
    ll y=(ull)a*(ull)b+(ull)c*(ull)d;
    return (y>0)-(y<0);
}
// czy istnieje t, dla ktorego o+t*d spelnia warunki scian S (bez skip) oraz a0+b0*t>0
bool interval(P o,P d,int skip,ll a0,ll b0){
    pll lo(0,0),hi(0,0);  // ulamki licznik/mianownik, mianownik 0 = brak ograniczenia
    auto less_=[](pll a,pll b){ return sgn(a.first,b.second,-b.first,a.second)<0; };
    auto add=[&](ll a,ll b){
        if(!b) return a>0;
        pll x=b>0 ? pll(-a,b) : pll(a,-b);
        if(b>0){ if(!lo.second || less_(lo,x)) lo=x; }
        else if(!hi.second || less_(x,hi)) hi=x;
        return true;
    };
    if(!add(a0,b0)) return false;
    for(int i=0;i<n;i++) if(lit[i] && i!=skip){
        P e=p[(i+1)%n]-p[i];
        if(!add(cross(e,o-p[i]),cross(e,d))) return false;
    }
    return !lo.second || !hi.second || less_(lo,hi);
}
bool check(){
    int cnt=count(lit.begin(),lit.end(),1);
    if(!cnt) return false;
    if(cnt==n){
        for(int i=0;i<n;i++) if(interval(p[i],p[(i+1)%n]-p[i],i,1,0)) return true;
        return false;
    }
    vector<pii> gaps;
    for(int i=0;i<n;i++) if(!lit[i] && lit[(i+n-1)%n]){
        int j=i;
        while(!lit[j]) j=(j+1)%n;
        gaps.pb({i,j});
    }
    for(auto [v,w]:gaps){
        P a=p[v],b=p[w];
        // bok nie moze przecinac cieciwy
        for(int i=0;i<n;i++){
            int j=(i+1)%n;
            if(i==v || i==w || j==v || j==w) continue;
            bool s1=cross(b-a,p[i]-a)>0,s2=cross(b-a,p[j]-a)>0;
            bool s3=cross(p[j]-p[i],a-p[i])>0,s4=cross(p[j]-p[i],b-p[i])>0;
            if(s1!=s2 && s3!=s4) return false;
        }
        ll area=cross(b,a);
        for(int i=v;i!=w;i=(i+1)%n) area+=cross(p[i],p[(i+1)%n]);
        if(area<0) return false;
    }
    P o=p[gaps[0].first],d=p[gaps[0].second]-o;
    if(gaps.size()==1) return interval(o,d,-1,0,-1) || interval(o,d,-1,-1,1);
    // lampa = o + (num/den)*d, przeciecie prostych dwoch pierwszych przerw
    P o2=p[gaps[1].first],d2=p[gaps[1].second]-o2;
    ll den=cross(d,d2),num=cross(o2-o,d2);
    if(!den) return false;
    if(den<0) den=-den, num=-num;
    for(auto [v,w]:gaps){
        P e=p[w]-p[v];
        if(sgn(cross(e,o-p[v]),den,cross(e,d),num)) return false;
        // lampa poza odcinkiem vw
        if(sgn(dot(o-p[v],e),den,dot(d,e),num)*sgn(dot(o-p[w],e),den,dot(d,e),num)<=0) return false;
    }
    for(int i=0;i<n;i++) if(lit[i]){
        P e=p[(i+1)%n]-p[i];
        if(sgn(cross(e,o-p[i]),den,cross(e,d),num)<=0) return false;
    }
    return true;
}

void solve(){
    int t;
    cin>>t;
    while(t--){
        cin>>n;
        p.assign(n,{0,0});
        lit.assign(n,0);
        // odbicie x -> -x zmienia kierunek obchodzenia na przeciwny do ruchu wskazowek
        for(P& a:p) cin>>a.x>>a.y, a.x=-a.x;
        for(char& c:lit) cin>>c, c=c=='S';
        cout<<(check() ? "TAK\n" : "NIE\n");
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

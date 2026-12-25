// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Najpierw idziemy z p do sasiedniej sprawnej stacji (dwie mozliwosci) i dopiero stamtad odsniezamy.
// 2. Wypad ze stacji czysci do k nowych metrow i kosztuje 2 * (najdalszy punkt). Najtaniej, gdy niepelny wypad jest najblizej stacji:
//    F(h) = 2(h + (h-k) + (h-2k) + ...) to koszt oczyszczenia h metrow z jednej strony z powrotami.
// 3. Przerwa g miedzy stacjami: dwa przejscia (tam i z powrotem) kosztuja 2g i czyszcza 2k metrow, jedno kosztuje g i czysci k.
//    Reszte r czyscimy wypadami z obu stron; F jest wypukla, wiec dzielimy r na pol: side(r) = F(r/2) + F(r - r/2).
// 4. Trasa zamknieta kosztuje sume C2 = 2g + side(g-2k) i F dla obu koncow drogi. Trasa nie musi wracac: przerwy miedzy startem
//    a meta kosztuja C1 = g + side(g-k), a z ostatniego wypadu nie wracamy.
// 5. Oszczednosc to suma s = C2 - C1 po przerwach od stacji startowej do ostatniej odwiedzonej plus zysk m z niewracania w niej,
//    albo suma wszystkich s w te strone plus dlugosc koncowego odcinka drogi.
// 6. Drzewo przedzialowe po stacjach trzyma sume C2, sume s i najlepszy prefiks / sufiks (suma s + m); zmiana stacji to O(log n).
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

const ll INF=4e18;
ll k;

// koszt oczyszczenia h metrow wypadami z jednej strony
ll F(ll h){
    if(h<=0) return 0;
    ll q=(h+k-1)/k;
    return 2*q*h-k*q*(q-1);
}
ll side(ll h){ return h<=0 ? 0 : F(h/2)+F(h-h/2); }

struct node{ ll c,s,pre,suf; };              // suma C2, suma s, najlepszy prefiks i sufiks
const node E={0,0,0,0};
node join(const node &a,const node &b){
    return {a.c+b.c,a.s+b.s,max(a.pre,a.s+b.pre),max(b.suf,b.s+a.suf)};
}

node gap(ll g){
    ll h=g-k,c2=2*g+side(g-2*k),c1=g+side(h),m=0;
    if(h>0){
        // najlepszy podzial, gdy nie wracamy z najdalszego wypadu: wielokrotnosc k blisko polowy
        ll z=h/2/k*k,best=INF;
        for(ll a:{z,z+k,h-z,h-z-k,h/2})
            if(a>=0 && a<=h) best=min(best,F(a)+F(h-a)-a);
        m=side(h)-best;
    }
    return {c2,c2-c1,c2-c1+m,c2-c1+m};
}

const int S=1<<18;
node t[2*S];
void put(int i,const node &v){
    for(t[i+=S]=v,i/=2;i;i/=2) t[i]=join(t[2*i],t[2*i+1]);
}
node get(int l,int r){                       // [l,r)
    node a=E,b=E;
    for(l+=S,r+=S;l<r;l/=2,r/=2){
        if(l&1) a=join(a,t[l++]);
        if(r&1) b=join(t[--r],b);
    }
    return join(a,b);
}

void solve(){
    int n=rd();
    ll len=rd();
    k=rd();
    int d=rd();
    vector<ll> x(n);
    for(ll &v:x) v=rd();
    set<int> st;                             // sprawne stacje
    for(int i=0;i<n;i++) st.insert(st.end(),i);
    for(int i=0;i<2*S;i++) t[i]=E;
    for(int i=0;i+1<n;i++) t[i+S]=gap(x[i+1]-x[i]);
    for(int i=S-1;i;i--) t[i]=join(t[2*i],t[2*i+1]);
    // lisc i = przerwa za sprawna stacja i
    while(d--){
        int z=rd(),u=rd();
        ll p=rd();
        while(z--){
            int i=rd()-1;
            auto it=st.insert(i).first;
            if(it!=st.begin()) put(*prev(it),gap(x[i]-x[*prev(it)]));
            if(next(it)!=st.end()) put(i,gap(x[*next(it)]-x[i]));
        }
        while(u--){
            int i=rd()-1;
            auto it=st.erase(st.find(i));
            put(i,E);
            if(it==st.begin()) continue;
            int a=*prev(it);
            put(a,it==st.end() ? E : gap(x[*it]-x[a]));
        }
        ll L=x[*st.begin()],R=len-x[*st.rbegin()];
        ll total=t[1].c+F(L)+F(R),res=INF;
        auto start=[&](int s){
            node a=get(0,s),b=get(s,n);
            ll gain=max({a.suf,a.s+L,b.pre,b.s+R});
            res=min(res,total-gain+abs(p-x[s]));
        };
        auto it=st.lower_bound(lower_bound(x.begin(),x.end(),p)-x.begin());
        if(it!=st.end()) start(*it);
        if(it!=st.begin()) start(*prev(it));
        cout << res << '\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

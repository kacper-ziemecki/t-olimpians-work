// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zapisujac punkt w ukladzie wyznaczonym przez dwie polproste, dostajemy warunek: lampa Q oswietla P, gdy obie
//    wspolrzedne P sa >= wspolrzednych Q. Wspolrzedne to iloczyny wektorowe, mieszcza sie w 64 bitach.
// 2. Kat zerowy: P i Q musza lezec na jednej prostej, a P dalej. Wspolrzedne to pary (c,t) i (-c,t),
//    gdzie c - numer prostej, t - polozenie na niej.
// 3. Jesli Q oswietla P, to po posortowaniu Q jest przed P. Dla ustalonej chwili mid mozna wiec jednym przejsciem
//    ustalic, ktore lampy swieca: i<=mid albo co najmniej k swiecacych wczesniej lamp (drzewo Fenwicka).
// 4. Wyszukiwanie binarne robimy rownolegle: lampy swiecace w chwili mid ida do przedzialu [l,mid], a pozostale
//    do [mid+1,r] z k zmniejszonym o policzone juz lampy. Razem O(n log^2 n).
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

const int N=200005;
int n,k[N],t[N],rx[N],ry[N],ord[N],tmp[N],bit[N];

void add(int i,int x){ for(;i<=n;i+=i&-i) bit[i]+=x; }
int sum(int i){
    int r=0;
    for(;i;i-=i&-i) r+=bit[i];
    return r;
}
// lampy ord[b..e-1] zapalaja sie w chwilach z [l,r]
void go(int l,int r,int b,int e){
    if(b==e) return;
    if(l==r){
        for(int i=b;i<e;i++) t[ord[i]]=l;
        return;
    }
    int mid=(l+r)/2,x=b,y=0;
    for(int i=b;i<e;i++){
        int v=ord[i],c=sum(ry[v]);
        if(v<=mid || c>=k[v]) add(ry[v],1), ord[x++]=v;
        else k[v]-=c, tmp[y++]=v;
    }
    for(int i=b;i<x;i++) add(ry[ord[i]],-1);
    copy(tmp,tmp+y,ord+x);
    go(l,mid,b,x), go(mid+1,r,x,e);
}

void solve(){
    n=rd();
    ll X1=rd(),Y1=rd(),X2=rd(),Y2=rd(),D=X1*Y2-X2*Y1;
    vector<pll> a(n+1),b(n+1);
    for(int i=1;i<=n;i++){
        ll x=rd(),y=rd();
        ll u=x*Y2-y*X2,w=X1*y-Y1*x;
        if(D>0) a[i]={u,0}, b[i]={w,0};
        else if(D<0) a[i]={-u,0}, b[i]={-w,0};
        else a[i]={w,X1*x+Y1*y}, b[i]={-w,X1*x+Y1*y};
    }
    for(int i=1;i<=n;i++) k[i]=rd();
    // zamiana wspolrzednych na numery 1..n
    auto rank_=[&](vector<pll>& v,int* r){
        iota(ord,ord+n,1);
        sort(ord,ord+n,[&](int p,int q){ return v[p]<v[q]; });
        for(int i=0,c=0;i<n;i++){
            if(!i || v[ord[i]]!=v[ord[i-1]]) c++;
            r[ord[i]]=c;
        }
    };
    rank_(a,rx), rank_(b,ry);
    sort(ord,ord+n,[](int p,int q){ return rx[p]!=rx[q] ? rx[p]<rx[q] : ry[p]<ry[q]; });
    go(1,n,0,n);
    for(int i=1;i<=n;i++) cout<<t[i]<<(i<n ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

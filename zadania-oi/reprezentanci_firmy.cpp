// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przedzialy sa rozlaczne albo zagniezdzone, wiec tworza las; obslugujemy je od najkrotszych (zawarte przed zawierajacymi).
// 2. Gdy w przedziale jest za malo wybranych, dobieramy najtanszych jeszcze nie wybranych z tego przedzialu.
// 3. To jest optymalne: koszt wyboru co najmniej t pracownikow jest funkcja wypukla, a kolejny krok zawsze dodaje najtanszego wolnego.
// 4. Kazdego wybieramy raz, wiec wystarcza drzewo przedzialowe z minimum i drzewo Fenwicka do liczenia wybranych: O((n+m) log n).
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

void solve(){
    int n=rd(),B=1;
    while(B<=n) B*=2;
    vector<pii> t(2*B,{INT_MAX,0});          // minimum (placa, numer) wsrod niewybranych
    for(int i=1;i<=n;i++) t[B+i]={rd(),i};
    for(int i=B-1;i;i--) t[i]=min(t[2*i],t[2*i+1]);
    int m=rd();
    vector<array<int,3>> q(m);
    for(auto &[a,b,p]:q) a=rd(), b=rd(), p=rd();
    sort(q.begin(),q.end(),[](auto &x,auto &y){ return x[1]-x[0]<y[1]-y[0]; });
    vector<int> f(n+1,0),res;
    auto sum=[&](int i){ int s=0; for(;i;i-=i&-i) s+=f[i]; return s; };
    ll cost=0;
    for(auto [a,b,p]:q){
        int need=p-(sum(b)-sum(a-1));
        while(need-->0){
            pii x={INT_MAX,0};
            for(int l=B+a,r=B+b+1;l<r;l/=2,r/=2){
                if(l&1) x=min(x,t[l++]);
                if(r&1) x=min(x,t[--r]);
            }
            cost+=x.first;
            res.pb(x.second);
            int i=B+x.second;
            t[i].first=INT_MAX;
            for(i/=2;i;i/=2) t[i]=min(t[2*i],t[2*i+1]);
            for(i=x.second;i<=n;i+=i&-i) f[i]++;
        }
    }
    cout << cost << '\n' << res.size() << '\n';
    for(size_t i=0;i<res.size();i++) cout << res[i] << (i+1<res.size() ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

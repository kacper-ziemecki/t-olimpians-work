// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Drogi dluzsze niz 1 zamieniamy na kilka krokow po 1: dla miasta v dodajemy stany "za 1 km w v" i "za 2 km w v".
//    Mamy 3n stanow i dodatkowy stan-licznik, ktory zlicza wszystkie wejscia do miast.
// 2. Macierz przejscia podniesiona do potegi L daje w liczniku liczbe wycieczek o dlugosci od 1 do L.
// 3. Liczymy potegi 2^0, 2^1, ..., az wycieczek bedzie co najmniej k, potem schodzimy po potegach w dol
//    i znajdujemy najmniejsze L. Wektor razy macierz to tylko O(n^2).
// 4. Liczby ograniczamy do 2*10^18. Przekroczenie wykrywamy, liczac rownolegle sume w typie double.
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

const ll CAP=2e18;
const int S=121;
typedef vector<ll> Row;
typedef vector<Row> Mat;
int s;  // liczba stanow

// wektor razy macierz z ograniczeniem do CAP
Row mul(const Row& a,const Mat& b){
    double f[S]={};
    ull g[S]={};
    for(int k=0;k<s;k++) if(a[k]){
        double x=a[k];
        const ll* r=b[k].data();
        for(int j=0;j<s;j++) if(r[j]) f[j]+=x*r[j], g[j]+=(ull)a[k]*r[j];
    }
    Row c(s);
    for(int j=0;j<s;j++) c[j]=f[j]>=2.1e18 ? CAP : min(CAP,(ll)g[j]);
    return c;
}

void solve(){
    int n,m;
    ll k;
    cin>>n>>m>>k;
    s=3*n+1;
    Mat a(s,Row(s));
    // stan v+c*n: za c km bedziemy w miescie v
    for(int v=0;v<n;v++) a[v+n][v]=a[v+2*n][v+n]=a[v+n][s-1]=1;
    a[s-1][s-1]=1;
    while(m--){
        int u,v,c;
        cin>>u>>v>>c;
        u--, v--, c--;
        a[u][v+c*n]++;
        if(!c) a[u][s-1]++;
    }
    vector<Mat> p={a};  // p[i] - macierz do potegi 2^i
    Row x(s);
    fill(x.begin(),x.begin()+n,1);
    while(mul(x,p.back())[s-1]<k){
        if(p.size()>62){
            cout<<-1<<'\n';
            return;
        }
        Mat q;
        for(auto& r:p.back()) q.pb(mul(r,p.back()));
        p.pb(q);
    }
    ll res=1;
    for(int i=p.size()-1;i>=0;i--){
        Row y=mul(x,p[i]);
        if(y[s-1]<k) x=y, res+=1LL<<i;
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

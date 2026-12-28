// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech a<=b to wysokosci sasiadow drzewa j. Po wstawieniu tam drzewa x koszt to |a-x|+|b-x|, czyli:
//    a+b-2x dla x<=a, b-a dla a<x<=b, 2x-a-b dla x>b.
// 2. Zamiana niesasiednich i, j zmienia wynik o koszt_i(h_j)+koszt_j(h_i)-koszt_i(h_i)-koszt_j(h_j).
// 3. Przegladamy i rosnaco po h_i. Typ drzewa j (ktory z 3 wzorow dla x=h_i) zmienia sie tylko 2 razy.
// 4. Drzewo przedzialowe po drzewach posortowanych wysokoscia trzyma dla kazdego typu t minimum z
//    w_j-2h_j, w_j, w_j+2h_j (tyle jest wzorow na koszt_i(h_j)), wiec dla i pytamy o 3 przedzialy.
// 5. Sasiadow i na chwile wyjmujemy z drzewa, a ich oraz konce rzedu sprawdzamy wprost w O(1).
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

const long long INF=4e18;
int n,N=1;
long long h[50005];
struct node{ long long v[3][3]; };       // [typ drzewa j][wspolczynnik -2,0,2 przy h_j]
vector<node> t;
vector<int> ord;
int rnk[50005],typ[50005];

long long edge(int i,int j){ return i<1 || j>n ? 0 : llabs(h[i]-h[j]); }
long long around(int i){ return edge(i-1,i)+edge(i,i+1); }

// dokladna zmiana wyniku po zamianie drzew i, j
long long delta(int i,int j){
    long long before=around(i)+around(j);
    swap(h[i],h[j]);
    long long after=around(i)+around(j);
    swap(h[i],h[j]);
    return after-before;                 // wspolna krawedz ma te sama dlugosc, wiec sie skraca
}

// ustawia lisc drzewa j zgodnie z jego typem (albo go wylacza)
void put(int j,bool on){
    int p=rnk[j]+N;
    node &x=t[p];
    for(auto &r:x.v) for(auto &y:r) y=INF;
    if(on){
        long long a=min(h[j-1],h[j+1]), b=max(h[j-1],h[j+1]);
        long long w=(typ[j]==0 ? a+b : typ[j]==1 ? b-a : -a-b)-around(j);
        for(int c=0;c<3;c++) x.v[typ[j]][c]=w+(c-1)*2*h[j];
    }
    for(p/=2;p;p/=2)
        for(int T=0;T<3;T++) for(int c=0;c<3;c++) t[p].v[T][c]=min(t[2*p].v[T][c],t[2*p+1].v[T][c]);
}

// minimum po pozycjach [l,r) dla wspolczynnika c, gdy wstawiamy wysokosc x
long long ask(int l,int r,int c,long long x){
    long long m[3]={INF,INF,INF};
    for(l+=N,r+=N;l<r;l/=2,r/=2){
        if(l&1){ for(int T=0;T<3;T++) m[T]=min(m[T],t[l].v[T][c]); l++; }
        if(r&1){ --r; for(int T=0;T<3;T++) m[T]=min(m[T],t[r].v[T][c]); }
    }
    return min({m[0]-2*x,m[1],m[2]+2*x});
}

void solve(){
    cin >> n;
    long long total=0;
    for(int i=1;i<=n;i++) cin >> h[i];
    for(int i=1;i<n;i++) total+=edge(i,i+1);
    ord.resize(n);
    iota(ord.begin(),ord.end(),1);
    sort(ord.begin(),ord.end(),[](int x,int y){ return h[x]<h[y]; });
    vector<long long> hs(n);
    for(int i=0;i<n;i++) rnk[ord[i]]=i, hs[i]=h[ord[i]];
    while(N<n) N*=2;
    t.resize(2*N);
    for(auto &x:t) for(auto &r:x.v) for(auto &y:r) y=INF;
    vector<long long> res(n+1);
    // konce rzedu liczymy wprost z kazdym innym drzewem
    for(int i=1;i<=n;i++) for(int j:{1,n}) if(i!=j){
        long long d=delta(i,j);
        res[i]=min(res[i],d); res[j]=min(res[j],d);
    }
    // zdarzenia: wysokosc, po przekroczeniu ktorej drzewo zmienia typ
    vector<pair<long long,int>> ev;
    for(int j=2;j<n;j++){
        put(j,1);
        ev.pb({h[j-1],j}); ev.pb({h[j+1],j});
    }
    sort(ev.begin(),ev.end());
    size_t e=0;
    for(int i:ord){
        while(e<ev.size() && ev[e].first<h[i]){ int j=ev[e++].second; typ[j]++; put(j,1); }
        if(i==1 || i==n) continue;
        for(int j:{i-1,i+1}){
            res[i]=min(res[i],delta(i,j));
            if(j>1 && j<n) put(j,0);
        }
        long long a=min(h[i-1],h[i+1]), b=max(h[i-1],h[i+1]), o=around(i);
        int p=upper_bound(hs.begin(),hs.end(),a)-hs.begin();
        int q=upper_bound(hs.begin(),hs.end(),b)-hs.begin();
        res[i]=min({res[i],ask(0,p,0,h[i])+a+b-o,ask(p,q,1,h[i])+b-a-o,ask(q,n,2,h[i])-a-b-o});
        for(int j:{i-1,i+1}) if(j>1 && j<n) put(j,1);
    }
    for(int i=1;i<=n;i++) cout << total+res[i] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Najdluzsza sciezka musi miec co najmniej n+m-2 krawedzi (przeciwne rogi), a przy obu wymiarach parzystych n+m-1; najwiecej to nm-1 (waz).
// 2. Rozwazamy drzewa: wszystkie kolumny pelne, a sasiednie kolumny j, j+1 polaczone jedna krawedzia w wierszu r_j.
// 3. Gdy wszystkie r_j sa srodkowym wierszem, dostajemy minimum; gdy na przemian sa dolem i gora - weza, czyli maksimum.
// 4. Przesuwajac kolejno r_j po 1, zmieniamy srednice najwyzej o 2, wiec wyszukiwaniem binarnym znajdujemy stan o srednicy k albo sasiednie stany k-1 i k+1.
// 5. W drugim przypadku bierzemy stan k+1 i przeczepiamy lisc z konca najdluzszej sciezki do innego sasiada: to zmienia srednice najwyzej o 1, wiec po kilku probach jest k.
// 6. Srednice takiego drzewa kolumnowego liczy sie w O(m); warto obrocic plansze, by wysokosc kolumny byla nieparzysta.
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

int n,m,k,c;
bool sw=false;

// laczniki miedzy kolumnami po wykonaniu s jednostkowych przesuniec
vector<int> state(ll s){
    vector<int> r(m-1);
    for(int j=0;j<m-1;j++){
        int t=j%2 ? 0 : n-1;
        int x=min<ll>(s,abs(t-c));
        s-=x;
        r[j]=t>c ? c+x : c-x;
    }
    return r;
}

// srednica drzewa kolumnowego
int diam(const vector<int> &r){
    int best=n-1,len=0;                      // len = najdalej z lewej do wejscia w kolumne
    for(int j=0;j<m;j++){
        if(j) best=max(best,len+max(r[j-1],n-1-r[j-1]));
        if(j<m-1){
            int b=r[j],x=max(b,n-1-b);
            if(j) x=max(x,len+abs(r[j-1]-b));
            len=x+1;
        }
    }
    return best;
}

vector<array<int,4>> adj;                    // sasiedzi komorki w drzewie (-1 = brak)
vector<int> ds;

void add(int a,int b){ for(int &x:adj[a]) if(x<0){ x=b; return; } }
void rem(int a,int b){ for(int &x:adj[a]) if(x==b){ x=-1; return; } }

// najdalszy wierzcholek od s i jego odleglosc
pii bfs(int s){
    vector<int> q={s};
    q.reserve(n*m);
    fill(ds.begin(),ds.end(),-1);
    ds[s]=0;
    for(size_t i=0;i<q.size();i++) for(int u:adj[q[i]]) if(u>=0 && ds[u]<0) ds[u]=ds[q[i]]+1, q.pb(u);
    return {q.back(),ds[q.back()]};
}

void out(int a,int b){
    int x=a/m+1,y=a%m+1,z=b/m+1,t=b%m+1;
    if(sw) swap(x,y), swap(z,t);
    cout << x << ' ' << y << ' ' << z << ' ' << t << '\n';
}

void solve(){
    cin >> n >> m >> k;
    if(n==1 || m==1){
        if(k!=n*m-1){ cout << "NIE\n"; return; }
        cout << "TAK\n";
        for(int i=1;i<n*m;i++){
            if(n==1) cout << 1 << ' ' << i << ' ' << 1 << ' ' << i+1 << '\n';
            else cout << i << ' ' << 1 << ' ' << i+1 << ' ' << 1 << '\n';
        }
        return;
    }
    if(n%2==0 && m%2==1) swap(n,m), sw=true;
    c=(n-1)/2;
    ll lo=0,hi=0;
    for(int j=0;j<m-1;j++) hi+=abs((j%2 ? 0 : n-1)-c);
    if(k<diam(state(0)) || k>n*m-1){ cout << "NIE\n"; return; }
    while(hi-lo>1){
        ll mid=(lo+hi)/2;
        if(diam(state(mid))<=k) lo=mid;
        else hi=mid;
    }
    if(diam(state(lo))==k) hi=lo;
    vector<int> r=state(hi);
    adj.assign(n*m,{-1,-1,-1,-1});
    ds.resize(n*m);
    auto edge=[&](int a,int b){ add(a,b); add(b,a); };
    for(int i=0;i+1<n;i++) for(int j=0;j<m;j++) edge(i*m+j,(i+1)*m+j);
    for(int j=0;j+1<m;j++) edge(r[j]*m+j,r[j]*m+j+1);
    // poprawki: przeczepianie lisci z koncow srednicy
    set<int> moved;
    while(true){
        int a=bfs(0).first;
        auto [b,d]=bfs(a);
        if(d==k) break;
        bool done=false;
        for(int x:{a,b}){
            if(done || moved.count(x)) continue;
            int par=*max_element(adj[x].begin(),adj[x].end()),i=x/m,j=x%m;
            for(auto [di,dj]:vector<pii>{{0,1},{0,-1},{1,0},{-1,0}}){
                int y=i+di,z=j+dj,u=y*m+z;
                if(done || y<0 || z<0 || y>=n || z>=m || u==par) continue;
                adj[x].fill(-1);
                rem(par,x);
                edge(x,u);
                if(bfs(bfs(0).first).second<=d){ done=true; moved.insert(x); break; }
                adj[x].fill(-1);
                rem(u,x);
                edge(x,par);
            }
        }
        if(!done) break;
    }
    cout << "TAK\n";
    for(int i=0;i<n*m;i++) for(int u:adj[i]) if(u>i) out(i,u);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

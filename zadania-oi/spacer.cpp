// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Miasta to wierzcholki hiperkostki bez k zabronionych. Pytamy, czy x i y sa w jednej skladowej.
// 2. Zbior s<=2^(n-1) wierzcholkow hiperkostki ma co najmniej s*(n-log2(s)) krawedzi wychodzacych.
// 3. Krawedzie wychodzace ze skladowej prowadza tylko do zabronionych wierzcholkow, wiec jest ich najwyzej n*k<=5000000.
//    Mala skladowa ma zatem s*(n-log2(s)) <= n*k, czyli jest niewielka.
// 4. Dwie rozne skladowe nie moga byc obie wieksze niz 2^(n-1). Robimy BFS z x: jesli skonczy sie, znamy odpowiedz.
//    Jesli przekroczy limit, skladowa x jest duza i robimy to samo z y. Dwie duze skladowe to ta sama skladowa.
// 5. Odwiedzone i zabronione wierzcholki trzymamy w tablicy haszujacej, a dla malych n w mapie bitowej.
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

typedef unsigned long long ull;

const int H=1<<21,S=26;
ull t[H];           // klucz+1, 0 = puste
bitset<1<<S> seen;  // zamiast haszowania, gdy n<=S
int n,k;
vector<ull> banned;

// wstawia x, zwraca false, gdy juz byl
bool add(ull x){
    if(n<=S){
        if(seen[x]) return false;
        return seen[x]=true;
    }
    x++;
    unsigned i=(x*0x9E3779B97F4A7C15ULL)>>43;
    while(t[i]){
        if(t[i]==x) return false;
        i=(i+1)&(H-1);
    }
    t[i]=x;
    return true;
}
// 0 - skladowa a nie zawiera b, 1 - zawiera, 2 - skladowa a jest duza
int bfs(ull a,ull b){
    memset(t,0,sizeof(t));
    seen.reset();
    for(ull x:banned) add(x);
    vector<ull> q={a};
    add(a);
    double half=pow(2,n-1),edges=(double)n*k;
    for(size_t i=0;i<q.size();i++){
        double s=q.size();
        if(s>half || (half>edges && s*(n-log2(s))>edges+1e-6)) return 2;
        for(int j=0;j<n;j++){
            ull v=q[i]^(1ULL<<j);
            if(add(v)){
                if(v==b) return 1;
                q.pb(v);
            }
        }
    }
    return 0;
}

void solve(){
    auto read=[](){
        string s;
        cin>>s;
        ull x=0;
        for(char c:s) x=2*x+c-'0';
        return x;
    };
    cin>>n>>k;
    ull x=read(),y=read();
    banned.resize(k);
    for(ull& b:banned) b=read();
    int r=x==y ? 1 : bfs(x,y);
    if(r==2) r=bfs(y,x);
    cout<<(r ? "TAK\n" : "NIE\n");
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

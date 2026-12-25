// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wazne sa tylko miasta 1..k+1 oraz n, wiec liczymy odleglosci miedzy nimi: k+1 razy Dijkstra.
// 2. dp[maska][v] = najkrotsza trasa z 1, po ktorej zwiedzono zbior maska, a ostatnie zwiedzone bylo v.
//    Miasto j mozna dolozyc, gdy wszystkie miasta, ktore musza byc przed nim, sa juz w masce.
// 3. Pelna tablica 2^20*20 nie miesci sie w 64 MB. Dla maski trzymamy wiec tylko stany v nalezace do maski
//    (srednio polowa): stany maski zaczynaja sie w pos[maska], a v ma w niej numer = liczba mniejszych bitow.
// 4. Ograniczenia sprawiaja, ze wiele masek jest nieosiagalnych, wiec takie maski od razu pomijamy.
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

typedef pair<int,int> pii;
const int INF=1000000000;
int n,m,k,g,d[25][25],need[25];
vector<pii> a[20005];

// odleglosci ze zrodla s (numer 0 to miasto 1, numer k+1 to miasto n)
void dijkstra(int s){
    vector<int> D(n+1,INF);
    priority_queue<pii,vector<pii>,greater<pii>> q;
    D[s]=0; q.push({0,s});
    while(!q.empty()){
        auto [x,v]=q.top(); q.pop();
        if(x>D[v]) continue;
        for(auto [u,l]:a[v]) if(x+l<D[u]){ D[u]=x+l; q.push({D[u],u}); }
    }
    for(int i=0;i<=k;i++) d[s-1][i]=D[i+1];
    d[s-1][k+1]=D[n];
}

void solve(){
    cin >> n >> m >> k;
    for(int i=0,p,q,l;i<m;i++){
        cin >> p >> q >> l;
        a[p].pb({q,l}); a[q].pb({p,l});
    }
    for(int s=1;s<=k+1;s++) dijkstra(s);
    cin >> g;
    for(int i=0,r,s;i<g;i++){
        cin >> r >> s;
        need[s-2]|=1<<(r-2);       // r musi byc zwiedzone przed s
    }
    if(!k){ cout << d[0][1] << endl; return; }
    int F=1<<k;
    vector<int> pos(F+1);
    for(int M=0;M<F;M++) pos[M+1]=pos[M]+__builtin_popcount(M);
    vector<int> dp(pos[F],INF);
    vector<char> ok(F);            // czy maska jest osiagalna
    ok[0]=1;
    for(int M=0;M<F;M++) if(ok[M]){
        for(int j=0;j<k;j++) if(!(M>>j&1) && (need[j]&M)==need[j]){
            int best= M ? INF : d[0][j+1], it=pos[M], N=M|1<<j;
            for(int R=M;R;R&=R-1) best=min(best,dp[it++]+d[__builtin_ctz(R)+1][j+1]);
            ok[N]=1;
            dp[pos[N]+__builtin_popcount(M&((1<<j)-1))]=best;
        }
    }
    int res=INF;
    for(int j=0;j<k;j++) res=min(res,dp[pos[F-1]+j]+d[j+1][k+1]);
    cout << res << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

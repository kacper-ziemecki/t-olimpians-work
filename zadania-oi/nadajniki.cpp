// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. W wierzcholku wystarcza 0, 1 lub 2 nadajniki. Krawedz miedzy dwoma pustymi wierzcholkami a, b jest dobra, gdy liczba
//    nadajnikow u sasiadow a plus liczba nadajnikow u sasiadow b wynosi co najmniej 2.
// 2. B[v][x] - minimum w poddrzewie v, gdy w v jest x>0 nadajnikow (krawedzie do dzieci sa wtedy dobre).
// 3. A[v][q][c] - minimum, gdy v jest pusty, ojciec ma q nadajnikow, a dzieci v razem c (wszystko obciete do 2).
// 4. Dla pustego v ustalamy T - liczbe nadajnikow u sasiadow v. Puste dziecko musi miec u swoich dzieci co najmniej 2-T.
//    Plecak po dzieciach z suma obcieta do 2 daje K[T][c], a A[v][q][c]=K[min(2,c+q)][c].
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

const int N=200005,INF=1e9;
vector<int> g[N];
int A[N][3][3],B[N][3],par_[N];

void solve(){
    int n=rd();
    for(int i=1;i<n;i++){
        int a=rd(),b=rd();
        g[a].pb(b);
        g[b].pb(a);
    }
    vector<int> ord={1};
    for(int i=0;i<(int)ord.size();i++) for(int u:g[ord[i]]) if(u!=par_[ord[i]]) par_[u]=ord[i], ord.pb(u);
    for(int i=n-1;i>=0;i--){
        int v=ord[i];
        for(int x=1;x<3;x++){
            B[v][x]=x;
            for(int u:g[v]) if(u!=par_[v])
                B[v][x]+=min({A[u][x][0],A[u][x][1],A[u][x][2],B[u][1],B[u][2]});
        }
        array<int,3> K[3];
        for(int T=0;T<3;T++){
            array<int,3> f={0,INF,INF};
            for(int u:g[v]) if(u!=par_[v]){
                int e=INF;  // puste dziecko, ktore ma u dzieci >=2-T
                for(int c=2-T;c<3;c++) e=min(e,A[u][0][c]);
                array<int,3> h={INF,INF,INF};
                for(int c=0;c<3;c++) for(int x=0;x<3;x++){
                    int y=min(2,c+x);
                    h[y]=min({h[y],f[c]+(x ? B[u][x] : e),INF});
                }
                f=h;
            }
            K[T]=f;
        }
        for(int q=0;q<3;q++) for(int c=0;c<3;c++) A[v][q][c]=K[min(2,c+q)][c];
    }
    cout<<min({A[1][0][0],A[1][0][1],A[1][0][2],B[1][1],B[1][2]})<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

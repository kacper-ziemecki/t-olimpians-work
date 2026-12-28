// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. "A o 1 lepszy od B" to t_B-t_A<=1 i t_A-t_B<=-1, a "C nie gorszy od D" to t_C-t_D<=0.
//    Kazda nierownosc to krawedz, a najkrotsza sciezka d[i][j] daje najwieksza mozliwa roznice t_j-t_i.
// 2. Ujemny cykl (d[i][i]<0) oznacza sprzecznosc.
// 3. Rozne silnie spojne skladowe mozna dowolnie rozsunac w czasie, wiec wyniki skladowych sie sumuja.
// 4. W skladowej kolejne czasy roznia sie o co najwyzej 1 (krawedzie maja wagi -1, 0, 1), wiec liczba roznych czasow
//    to najwieksze d[i][j]+1 w tej skladowej.
// 5. n<=600, wiec wystarcza algorytm Floyda-Warshalla.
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

const int INF=1e8;
int d[605][605];

void solve(){
    int n=rd(),m1=rd(),m2=rd();
    for(int i=1;i<=n;i++) for(int j=1;j<=n;j++) d[i][j]=i==j ? 0 : INF;
    while(m1--){
        int a=rd(),b=rd();
        d[a][b]=min(d[a][b],1);
        d[b][a]=min(d[b][a],-1);
    }
    while(m2--){
        int c=rd(),e=rd();
        d[e][c]=min(d[e][c],0);
    }
    for(int k=1;k<=n;k++)
        for(int i=1;i<=n;i++){
            int x=d[i][k];
            if(x<INF) for(int j=1;j<=n;j++) if(d[k][j]<INF) d[i][j]=min(d[i][j],x+d[k][j]);
        }
    for(int i=1;i<=n;i++) if(d[i][i]<0){ cout<<"NIE\n"; return; }
    vector<bool> used(n+1);
    int res=0;
    for(int i=1;i<=n;i++) if(!used[i]){
        // skladowa wierzcholka i: osiagalnosc w obie strony
        vector<int> c;
        for(int j=1;j<=n;j++) if(d[i][j]<INF && d[j][i]<INF) c.pb(j), used[j]=true;
        int best=0;
        for(int a:c) for(int b:c) best=max(best,d[a][b]);
        res+=best+1;
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

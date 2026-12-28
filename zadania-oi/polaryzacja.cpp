// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Minimum to n-1: drzewo jest dwudzielne, wiec kazda krawedz kierujemy z jednej strony na druga
//    i zadna trasa nie ma dwoch krawedzi.
// 2. Maksimum: istnieje wierzcholek r, w ktorym kazde poddrzewo jest skierowane w calosci do r albo od r.
//    Najlepszy jest centroid.
// 3. Wynik = suma po wierzcholkach (rozmiar poddrzewa - 1) + a*(n-1-a), gdzie a to laczny rozmiar poddrzew do r.
// 4. Mozliwe a to problem plecakowy: rozmiary sumuja sie do n-1, wiec po zamianie kazdych trzech rownych s
//    na s i 2s zostaje O(sqrt(n)) liczb, a plecak liczymy bitsetem.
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

const int N=250005;

void solve(){
    int n=rd();
    vector<vector<int>> g(n+1);
    for(int i=1;i<n;i++){
        int a=rd(),b=rd();
        g[a].pb(b), g[b].pb(a);
    }
    vector<int> par(n+1),sz(n+1),q;
    // rozmiary poddrzew po ukorzenieniu w r
    auto root_=[&](int r){
        q={r}, par[r]=0;
        for(int i=0;i<(int)q.size();i++) for(int u:g[q[i]]) if(u!=par[q[i]]) par[u]=q[i], q.pb(u);
        fill(sz.begin(),sz.end(),1);
        for(int i=n-1;i;i--) sz[par[q[i]]]+=sz[q[i]];
    };
    root_(1);
    // centroid: ostatni wierzcholek BFS z poddrzewem wiekszym niz n/2
    int r=1;
    for(int v:q) if(2*sz[v]>n) r=v;
    root_(r);
    ll sum=0,best=0;
    for(int v=1;v<=n;v++) sum+=sz[v]-1;
    vector<int> cnt(n+1);
    for(int u:g[r]) cnt[sz[u]]++;
    static bitset<N> can;
    can[0]=1;
    for(int s=1;s<=n;s++){
        if(cnt[s]>2){
            int x=(cnt[s]-1)/2;
            cnt[s]-=2*x, cnt[2*s]+=x;
        }
        while(cnt[s]--) can|=can<<s;
    }
    for(int a=0;a<n;a++) if(can[a]) best=max(best,(ll)a*(n-1-a));
    cout<<n-1<<' '<<sum+best<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

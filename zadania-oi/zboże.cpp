// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Nowy zamek v zwieksza wynik o dwukrotnosc sumy odleglosci od v do zamkow juz stojacych.
// 2. Centroidy: sciezka miedzy v a innym zamkiem przechodzi przez ich najnizszy wspolny centroid c.
//    Dla kazdego centroidu trzymamy liczbe zamkow w jego czesci, sume odleglosci do niego
//    i sume odleglosci do centroidu o poziom wyzej.
// 3. Dla kazdego z O(log n) centroidow nad v dodajemy sum[c] + cnt[c]*d(v,c) i odejmujemy zamki
//    z tej samej mniejszej czesci co v, policzone juz glebiej.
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

const int N=1e5+5;
vector<pii>g[N];
vector<pair<int,ll>>up[N]; // centroidy nad wierzcholkiem (od gory) i odleglosci do nich
bool del[N];
int par[N],sz[N],cnt[N];
ll sum[N],sump[N],d[N];

vector<int> bfs(int s){ // wierzcholki czesci od s, liczy par i d
    vector<int>q={s};
    par[s]=0; d[s]=0;
    for(int i=0;i<(int)q.size();i++)
        for(auto [u,c]:g[q[i]]) if(u!=par[q[i]] && !del[u]){
            par[u]=q[i];
            d[u]=d[q[i]]+c;
            q.pb(u);
        }
    return q;
}

void solve(){
    int n=rd(),k=rd();
    for(int i=1;i<n;i++){
        int a=rd(),b=rd(),c=rd();
        g[a].pb({b,c});
        g[b].pb({a,c});
    }
    vector<int>st={1};
    while(!st.empty()){ // podzial na centroidy
        auto q=bfs(st.back());
        st.pop_back();
        int all_=q.size(),c=q[0];
        for(int v:q) sz[v]=1;
        for(int i=all_-1;i;i--) sz[par[q[i]]]+=sz[q[i]];
        for(int v:q) if(2*sz[v]>=all_) c=v; // najglebszy wierzcholek z co najmniej polowa czesci
        for(int v:bfs(c)) up[v].pb({c,d[v]});
        del[c]=1;
        for(auto [u,x]:g[c]) if(!del[u]) st.pb(u);
    }
    ll ans=0;
    auto build=[&](int v){ // stawia zamek w v
        for(int i=0;i<(int)up[v].size();i++){
            auto [c,x]=up[v][i];
            ans+=sum[c]+cnt[c]*x;
            if(i+1<(int)up[v].size()){
                int e=up[v][i+1].first;
                ans-=sump[e]+cnt[e]*x;
            }
        }
        for(int i=0;i<(int)up[v].size();i++){
            auto [c,x]=up[v][i];
            cnt[c]++;
            sum[c]+=x;
            if(i) sump[c]+=up[v][i-1].second;
        }
    };
    build(1);
    while(k--){
        build(rd());
        cout<<2*ans<<endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

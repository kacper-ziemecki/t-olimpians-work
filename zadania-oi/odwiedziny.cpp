// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trase a-b dzielimy w najnizszym wspolnym przodku l. Postoje po obu stronach leza co k krokow od a i od b w gore
//    (bo k dzieli cala dlugosc trasy), a l liczymy tylko raz.
// 2. Duze k (k>=B): postojow jest najwyzej n/B, skaczemy po nich bezposrednio. K-ty przodek z dekompozycji na sciezki.
// 3. Male k: dla kazdego k liczymy w O(n) sumy s[v]=c[v]+s[przodek o k wyzej] i odpowiadamy na zapytania z tym k
//    jako roznice dwoch sum. Razem O(n*sqrt(n)).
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

const int N=50005,B=150;
int n,c[N],t[N],par[N],dep[N],sz[N],heavy[N],top_[N],pos[N],at_[N],ord[N],up[N],s[N],res[N];
vector<int> g[N],who[B];

// k-ty przodek v (0, gdy nie istnieje)
int anc(int v,int k){
    if(k>dep[v]) return 0;
    while(k>pos[v]-pos[top_[v]]) k-=pos[v]-pos[top_[v]]+1, v=par[top_[v]];
    return at_[pos[v]-k];
}
int lca(int a,int b){
    while(top_[a]!=top_[b]){
        if(dep[top_[a]]>dep[top_[b]]) a=par[top_[a]];
        else b=par[top_[b]];
    }
    return dep[a]<dep[b] ? a : b;
}

void solve(){
    cin>>n;
    for(int i=1;i<=n;i++) cin>>c[i];
    for(int i=1;i<n;i++){
        int a,b;
        cin>>a>>b;
        g[a].pb(b), g[b].pb(a);
    }
    // kolejnosc BFS, rozmiary, ciezkie sciezki
    int m=0;
    ord[m++]=1;
    for(int i=0;i<m;i++) for(int x:g[ord[i]]) if(x!=par[ord[i]]) par[x]=ord[i], dep[x]=dep[ord[i]]+1, ord[m++]=x;
    for(int i=n-1;i>=0;i--){
        int v=ord[i],p=par[v];
        sz[p]+=++sz[v];
        if(!heavy[p] || sz[v]>sz[heavy[p]]) heavy[p]=v;
    }
    int cnt=0;
    for(int i=0;i<n;i++) if(i==0 || heavy[par[ord[i]]]!=ord[i])
        for(int v=ord[i];v;v=heavy[v]) top_[v]=ord[i], pos[v]=cnt, at_[cnt++]=v;
    for(int i=1;i<=n;i++) cin>>t[i];
    for(int i=1;i<n;i++){
        int k,a=t[i],b=t[i+1];
        cin>>k;
        if(k<B){
            who[k].pb(i);
            continue;
        }
        int l=lca(a,b);
        if((dep[a]-dep[l])%k==0) res[i]-=c[l];
        for(int v:{a,b}) for(;v && dep[v]>=dep[l];v=anc(v,k)) res[i]+=c[v];
    }
    for(int v=1;v<=n;v++) up[v]=v;
    for(int k=1;k<B;k++){
        for(int v=1;v<=n;v++) up[v]=par[up[v]];  // przodek o k wyzej
        if(who[k].empty()) continue;
        for(int i=0;i<n;i++) s[ord[i]]=c[ord[i]]+s[up[ord[i]]];
        for(int i:who[k]){
            int a=t[i],b=t[i+1],l=lca(a,b);
            if((dep[a]-dep[l])%k==0) res[i]-=c[l];
            for(int v:{a,b}) res[i]+=s[v]-s[anc(v,((dep[v]-dep[l])/k+1)*k)];
        }
    }
    for(int i=1;i<n;i++) cout<<res[i]<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

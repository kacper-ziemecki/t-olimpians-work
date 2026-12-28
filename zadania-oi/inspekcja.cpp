// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kolejne stacje musza lezec w roznych poddrzewach S. Przy n-1 stacjach najwieksze poddrzewo moze ich miec
//    najwyzej sufit((n-1)/2), czyli S musi byc centroidem drzewa (jest ich 1 lub 2).
// 2. Czas to 2*(suma odleglosci od S) - (odleglosc ostatniej stacji), wiec ostatnia ma byc najdalsza.
// 3. Wyjatek: gdy najwieksze poddrzewo ma dokladnie n/2 stacji, musi zawierac pierwsza i ostatnia stacje -
//    wtedy bierzemy najdalsza stacje z tego poddrzewa.
// 4. Wystarczy policzyc rozmiary poddrzew i zrobic BFS z centroidow: O(n).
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

void solve(){
    int n=rd();
    vector<pii> e(n-1);
    vector<int> beg(n+2),adj(2*n);
    for(auto& a:e) a.first=rd(), a.second=rd(), beg[a.first+1]++, beg[a.second+1]++;
    for(int v=1;v<=n+1;v++) beg[v]+=beg[v-1];
    vector<int> it(beg.begin(),beg.end()),par(n+1),q;
    for(auto& a:e) adj[it[a.first]++]=a.second, adj[it[a.second]++]=a.first;
    // kolejnosc BFS i ojcowie
    auto bfs=[&](int s){
        q.assign(1,s);
        par[s]=0;
        for(int i=0;i<(int)q.size();i++){
            int v=q[i];
            for(int j=beg[v];j<beg[v+1];j++) if(adj[j]!=par[v]) par[adj[j]]=v, q.pb(adj[j]);
        }
    };
    bfs(1);
    vector<int> sz(n+1,1),big(n+1);       // big - najwieksza czesc po usunieciu wierzcholka
    for(int i=n-1;i>=0;i--){
        int v=q[i];
        big[v]=max(big[v],n-sz[v]);
        sz[par[v]]+=sz[v];
        big[par[v]]=max(big[par[v]],sz[v]);
    }
    vector<int> d(n+1),top(n+1);
    for(int s=1;s<=n;s++){
        if(2*big[s]>n){ cout<<"-1\n"; continue; }
        bfs(s);
        vector<int> cnt(n+1);             // liczba stacji w poddrzewie kazdego sasiada s
        d[s]=0;
        ll sum=0;
        for(int i=1;i<n;i++){
            int v=q[i];
            d[v]=d[par[v]]+1;
            top[v]= par[v]==s ? v : top[par[v]];
            cnt[top[v]]++;
            sum+=2*d[v];
        }
        int last=0;
        for(int i=1;i<n;i++) if(2*big[s]<n || 2*cnt[top[q[i]]]==n) last=max(last,d[q[i]]);
        cout<<sum-last<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

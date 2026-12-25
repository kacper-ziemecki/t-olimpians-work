// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Najkrotsza sciezka z zapytania ma ponad n/10 wierzcholkow, wiec losowy wierzcholek lezy na
//    niej z prawdopodobienstwem co najmniej 1/10.
// 2. Dla losowego v liczymy BFS i poprawiamy wszystkie odpowiedzi: min(dist(s,v)+dist(v,t)).
//    Gdy v lezy na sciezce, dostajemy dokladny wynik, a nigdy nie dostaniemy za malego.
// 3. Po 160 roznych wierzcholkach szansa pomylki w jednym zapytaniu to 0.9^160 < 10^-7.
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
    int n=rd(),m=rd(),p=rd();
    vector<int> st(n+2),g(2*m),a(m),b(m);
    for(int i=0;i<m;i++) a[i]=rd(), b[i]=rd(), st[a[i]]++, st[b[i]]++;
    for(int i=1;i<=n+1;i++) st[i]+=st[i-1];
    for(int i=0;i<m;i++) g[--st[a[i]]]=b[i], g[--st[b[i]]]=a[i];
    vector<pii> ask(p);
    for(auto &x:ask) x.first=rd(), x.second=rd();
    vector<int> ans(p,INT_MAX),o(n),d(n+1),q(n);
    iota(o.begin(),o.end(),1);
    mt19937 rng(712367);
    shuffle(o.begin(),o.end(),rng);
    for(int i=0;i<min(n,160);i++){
        fill(d.begin(),d.end(),-1);
        int l=0,r=0;
        q[r++]=o[i];
        d[o[i]]=0;
        while(l<r){
            int v=q[l++];
            for(int j=st[v];j<st[v+1];j++)
                if(d[g[j]]<0) d[g[j]]=d[v]+1, q[r++]=g[j];
        }
        for(int j=0;j<p;j++) ans[j]=min(ans[j],d[ask[j].first]+d[ask[j].second]);
    }
    for(int x:ans) cout<<x<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

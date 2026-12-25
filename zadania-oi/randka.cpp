// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Z kazdej komory wychodzi jedna strzalka, wiec kazda skladowa to cykl z doczepionymi drzewami.
// 2. Gdy oboje sa w tym samym drzewie (ten sam korzen na cyklu), spotykaja sie w LCA - to minimalizuje obie drogi.
// 3. W przeciwnym razie oboje musza dojsc do swoich korzeni na cyklu, a potem jedno dochodzi po cyklu do drugiego.
//    Sa dwie mozliwosci, porownujemy je po (max, min, droga kobiety).
// 4. Rozne skladowe: -1 -1.
// 5. LCA liczymy skokami o potegi dwojki, a wierzcholki drzew przetwarzamy w kolejnosci usuwania lisci.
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

const int N=500005,LG=19;
int up[N][LG],dep[N],root_[N],cyc[N],pos[N],len[N],deg[N];

int lca(int a,int b){
    if(dep[a]<dep[b]) swap(a,b);
    for(int j=0,x=dep[a]-dep[b];x;j++,x>>=1) if(x&1) a=up[a][j];
    if(a==b) return a;
    for(int j=LG-1;j>=0;j--) if(up[a][j]!=up[b][j]) a=up[a][j], b=up[b][j];
    return up[a][0];
}

void solve(){
    int n=rd(),k=rd();
    vector<int> nxt(n+1),q;
    for(int i=1;i<=n;i++) nxt[i]=rd(), deg[nxt[i]]++;
    // usuwanie lisci: zostaja tylko cykle
    for(int i=1;i<=n;i++) if(!deg[i]) q.pb(i);
    for(int i=0;i<(int)q.size();i++) if(!--deg[nxt[q[i]]]) q.pb(nxt[q[i]]);
    for(int i=1;i<=n;i++) if(deg[i] && !cyc[i]){
        int c=0;
        for(int v=i;!cyc[v];v=nxt[v]){
            cyc[v]=i, pos[v]=c++, root_[v]=v;
            for(int j=0;j<LG;j++) up[v][j]=v;
        }
        len[i]=c;
    }
    // drzewa od korzeni w dol
    for(int i=(int)q.size()-1;i>=0;i--){
        int v=q[i],p=nxt[v];
        dep[v]=dep[p]+1, root_[v]=root_[p], cyc[v]=cyc[p];
        up[v][0]=p;
        for(int j=1;j<LG;j++) up[v][j]=up[up[v][j-1]][j-1];
    }
    while(k--){
        int a=rd(),b=rd();
        if(cyc[a]!=cyc[b]){ cout<<"-1 -1\n"; continue; }
        int x=dep[a],y=dep[b];
        if(root_[a]==root_[b]){
            int l=dep[lca(a,b)];
            cout<<x-l<<' '<<y-l<<'\n';
            continue;
        }
        int c=len[cyc[a]],d=(pos[root_[b]]-pos[root_[a]]+c)%c;
        // albo on idzie dalej o d, albo ona o c-d
        auto key=[](int s,int t){ return make_tuple(max(s,t),min(s,t),t); };
        if(key(x+d,y)<key(x,y+c-d)) x+=d;
        else y+=c-d;
        cout<<x<<' '<<y<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

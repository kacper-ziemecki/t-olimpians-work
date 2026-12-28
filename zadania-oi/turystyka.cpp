// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zadna sciezka nie ma wiecej niz 10 miast, wiec drzewo DFS ma glebokosc najwyzej 10, a kazda droga laczy
//    wierzcholek z jego przodkiem.
// 2. Wystarczy pamietac stany miast na sciezce od korzenia: 0 - stoi PIT, 1 - PIT jest u sasiada, 2 - jeszcze brak.
//    To najwyzej 3^10 ukladow.
// 3. f[d][S] = najmniejszy koszt dla juz przejrzanych wierzcholkow, gdy sciezka glebokosci d ma stany S.
//    Wejscie do v: PIT w v (poprawia sasiednich przodkow ze stanem 2 na 1) albo brak PIT-u
//    (stan 1, jesli jakis sasiedni przodek ma PIT, inaczej 2).
// 4. Wychodzac z dziecka, odrzucamy uklady, w ktorych zostalo ono ze stanem 2.
// 5. Zmiany ukladow dla v liczymy dla wszystkich S naraz, dokladajac kolejnych przodkow.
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

const int INF=1e9;
int n,c[20005],dep[20005],pw[12],f[11][59049],to[59049],good[59049];
vector<int> g[20005];

void dfs(int v,int d){
    dep[v]=d;
    // przodkowie maja glebokosci 0..d-1
    bool adj[11]={};
    for(int u:g[v]) if(dep[u]>=0 && dep[u]<d) adj[dep[u]]=true;
    // to[S] - uklad po postawieniu PIT-u w v, good[S] - czy jakis sasiad v ma PIT
    to[0]=good[0]=0;
    for(int i=0;i<d;i++) for(int s=0;s<pw[i];s++) for(int x=2;x>=0;x--){
        to[s+x*pw[i]]=to[s]+(adj[i] && x==2 ? 1 : x)*pw[i];
        good[s+x*pw[i]]=good[s] || (adj[i] && !x);
    }
    static int one=0;
    int* p=d ? f[d-1] : &one;
    int* q=f[d];
    fill(q,q+pw[d+1],INF);
    for(int s=0;s<pw[d];s++) if(p[s]<INF){
        int& a=q[s+(good[s] ? 1 : 2)*pw[d]];
        a=min(a,p[s]);
        int& b=q[to[s]];
        b=min(b,p[s]+c[v]);
    }
    for(int u:g[v]) if(dep[u]<0){
        dfs(u,d+1);
        for(int s=0;s<pw[d+1];s++) q[s]=min(f[d+1][s],f[d+1][s+pw[d+1]]);
    }
}

void solve(){
    n=rd();
    int m=rd(),res=0;
    for(int i=1;i<=n;i++) c[i]=rd(), dep[i]=-1;
    while(m--){
        int a=rd(),b=rd();
        g[a].pb(b), g[b].pb(a);
    }
    pw[0]=1;
    for(int i=1;i<12;i++) pw[i]=3*pw[i-1];
    for(int v=1;v<=n;v++) if(dep[v]<0){
        dfs(v,0);
        res+=min(f[0][0],f[0][1]);
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

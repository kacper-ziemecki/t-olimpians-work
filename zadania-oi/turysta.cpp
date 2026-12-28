// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Graf jest turniejem, wiec jego silnie spojne skladowe ustawiaja sie w ciag: kazda
//    wczesniejsza ma krawedzie do wszystkich pozniejszych.
// 2. Silnie spojny turniej ma cykl Hamiltona. Z miasta v obchodzimy wiec cykl jego skladowej,
//    a potem w calosci cykle kolejnych skladowych - odwiedzamy wszystko, co osiagalne.
// 3. Po posortowaniu malejaco po stopniu wyjsciowym skladowa konczy sie tam, gdzie suma
//    stopni c pierwszych wierzcholkow wynosi c(c-1)/2 + c(n-c).
// 4. Sciezke Hamiltona budujemy wstawianiem. Cykl rosnie od jej poczatku: jesli y to pierwszy
//    wierzcholek spoza cyklu, a p[i] bije jakis wierzcholek cyklu, to istnieje miejsce j, ze
//    j->y oraz p[i]->nast(j), i tam wstawiamy caly fragment y..p[i]. Razem O(n^2).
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

bool e[2005][2005];

// cykl Hamiltona silnie spojnej skladowej c
vector<int> cycle(const vector<int> &c){
    vector<int> p,res;
    for(int v:c){
        size_t i=0;
        while(i<p.size() && e[p[i]][v]) i++;
        p.insert(p.begin()+i,v);
    }
    vector<int> nxt(2005);
    nxt[p[0]]=p[0];
    int y=1,m=p.size(); // p[0..y-1] jest juz na cyklu
    for(int i=1;i<m;i++){
        int j=p[0];
        do{
            if(e[j][p[y]] && e[p[i]][nxt[j]]){
                // wstawiamy p[y..i] miedzy j i nxt[j]
                int u=nxt[j];
                nxt[j]=p[y];
                for(int t=y;t<i;t++) nxt[p[t]]=p[t+1];
                nxt[p[i]]=u;
                y=i+1;
                break;
            }
            j=nxt[j];
        }while(j!=p[0]);
    }
    int v=p[0];
    do res.pb(v), v=nxt[v]; while(v!=p[0]);
    return res;
}

void solve(){
    int n=rd();
    vector<int> deg(n+1),ord(n),cur;
    for(int i=2;i<=n;i++)
        for(int j=1;j<i;j++){
            if(rd()) e[j][i]=true, deg[j]++;
            else e[i][j]=true, deg[i]++;
        }
    iota(ord.begin(),ord.end(),1);
    sort(ord.begin(),ord.end(),[&](int a,int b){ return deg[a]>deg[b]; });
    // tour = sklejone cykle kolejnych skladowych, pos/l/r = miejsce miasta i granice skladowej
    vector<int> tour,pos(n+1),l(n+1),r(n+1);
    int s=0;
    for(int i=0;i<n;i++){
        cur.pb(ord[i]);
        s+=deg[ord[i]];
        int c=i+1;
        if(s==c*(c-1)/2+c*(n-c)){
            int b=tour.size();
            for(int v:cycle(cur)){
                pos[v]=tour.size();
                l[v]=b;
                r[v]=c;
                tour.pb(v);
            }
            cur.clear();
        }
    }
    string out;
    auto add=[&](int v){ out+=' '; out+=to_string(v); };
    for(int v=1;v<=n;v++){
        out+=to_string(n-l[v]);
        for(int i=pos[v];i<r[v];i++) add(tour[i]);
        for(int i=l[v];i<pos[v];i++) add(tour[i]);
        for(int i=r[v];i<n;i++) add(tour[i]);
        out+='\n';
    }
    cout<<out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

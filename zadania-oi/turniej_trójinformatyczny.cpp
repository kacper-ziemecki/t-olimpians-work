// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. "Lepszy w co najmniej dwoch konkurencjach" zadaje turniej (graf z jedna krawedzia miedzy
//    kazda para). a moralnie zwycieza b, gdy istnieje sciezka z a do b, czyli gdy silnie spojna
//    skladowa a nie lezy za skladowa b (skladowe turnieju tworza ciag).
// 2. Po posortowaniu malejaco po liczbie pokonanych skladowa konczy sie tam, gdzie suma stopni
//    pierwszych c zawodnikow wynosi c(c-1)/2 + c(n-c).
// 3. Stopien: jesli c_ij to liczba zawodnikow gorszych w konkurencjach i oraz j, a c_123 gorszych
//    we wszystkich, to stopien = c_12+c_13+c_23-2*c_123.
// 4. c_ij liczymy drzewem Fenwicka, a c_123 (trojwymiarowe porownanie) metoda dziel i zwyciezaj
//    z drzewem Fenwicka. Czas O(n log^2 n + m).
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

const int N=500005;
struct P{ int y,z,id; };
int n,r[3][N],bit[N];
ll deg[N];
P a[N],tmp[N];

// drzewo Fenwicka: dodawanie wartosci x i liczba elementow wiekszych od x
void add(int x,int d){ for(x=n+1-x;x<=n;x+=x&-x) bit[x]+=d; }
int greaterThan(int x){ int s=0; for(x=n-x;x>0;x-=x&-x) s+=bit[x]; return s; }

// a posortowane po pierwszej konkurencji; po wyjsciu fragment posortowany po y
void cdq(int l,int p){
    if(p-l<2) return;
    int m=(l+p)/2;
    cdq(l,m);
    cdq(m,p);
    int j=p;
    for(int i=m-1;i>=l;i--){
        while(j>m && a[j-1].y>a[i].y) add(a[--j].z,1);
        deg[a[i].id]-=2*greaterThan(a[i].z);
    }
    for(;j<p;j++) add(a[j].z,-1);
    merge(a+l,a+m,a+m,a+p,tmp+l,[](const P &u,const P &v){ return u.y<v.y; });
    copy(tmp+l,tmp+p,a+l);
}

void solve(){
    n=rd();
    for(auto &t:r) for(int i=1;i<=n;i++) t[i]=rd();
    vector<int> at(n+1);
    // liczby zawodnikow gorszych w dwoch ustalonych konkurencjach
    for(int x=0;x<3;x++){
        int y=(x+1)%3;
        for(int i=1;i<=n;i++) at[r[x][i]]=i;
        fill(bit,bit+n+1,0);
        for(int i=n;i;i--){
            int v=at[i];
            deg[v]+=greaterThan(r[y][v]);
            add(r[y][v],1);
        }
    }
    fill(bit,bit+n+1,0);
    for(int i=1;i<=n;i++) a[r[0][i]-1]={r[1][i],r[2][i],i};
    cdq(0,n);

    // sortowanie przez zliczanie i podzial na skladowe
    vector<int> cnt(n+1),ord(n),id(n+1);
    for(int i=1;i<=n;i++) cnt[n-1-deg[i]+1]++;
    for(int i=1;i<=n;i++) cnt[i]+=cnt[i-1];
    for(int i=1;i<=n;i++) ord[cnt[n-1-deg[i]]++]=i;
    ll s=0;
    int k=0;
    for(ll c=1;c<=n;c++){
        int v=ord[c-1];
        id[v]=k;
        s+=deg[v];
        if(s==c*(c-1)/2+c*(n-c)) k++;
    }
    string out;
    for(int m=rd();m;m--){
        int x=rd(),y=rd();
        out+=id[x]<=id[y] ? "TAK\n" : "NIE\n";
    }
    cout<<out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ocene mozna podniesc po i-tym uczniu dokladnie wtedy, gdy na pierwszych i miejscach stoja
//    uczniowie o umiejetnosciach 1..i. Wynik to liczba takich i (zawsze pasuje i=n).
// 2. Niech c[i] = ile osob z pierwszych i miejsc ma umiejetnosc > i. Szukamy liczby i z c[i]=0.
// 3. Uczen o umiejetnosci a na miejscu p dodaje 1 do c na przedziale [p, a-1] (gdy p<a).
// 4. Drzewo przedzialowe: dodawanie na przedziale oraz minimum z liczba wystapien (minimum
//    zawsze wynosi 0). Zamiana miejsc to 4 operacje na przedziale.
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

const int N=1<<21;
int mn[N],cnt[N],add[N]; // mn i cnt uwzgledniaja juz add wierzcholka
int c[1000005],a[1000005];

void pull(int v){
    int x=mn[2*v],y=mn[2*v+1];
    mn[v]=min(x,y)+add[v];
    cnt[v]=(x<=y ? cnt[2*v] : 0)+(y<=x ? cnt[2*v+1] : 0);
}
void build(int v,int l,int r){
    if(l==r){ mn[v]=c[l]; cnt[v]=1; return; }
    int m=(l+r)/2;
    build(2*v,l,m);
    build(2*v+1,m+1,r);
    pull(v);
}
void upd(int v,int l,int r,int x,int y,int d){
    if(x<=l && r<=y){ mn[v]+=d; add[v]+=d; return; }
    int m=(l+r)/2;
    if(x<=m) upd(2*v,l,m,x,y,d);
    if(y>m) upd(2*v+1,m+1,r,x,y,d);
    pull(v);
}

void solve(){
    int n=rd(),z=rd();
    for(int i=1;i<=n;i++){
        a[i]=rd();
        if(i<a[i]) c[i]++, c[a[i]]--;
    }
    for(int i=1;i<=n;i++) c[i]+=c[i-1];
    build(1,1,n);
    auto change=[&](int p,int d){ if(p<a[p]) upd(1,1,n,p,a[p]-1,d); };
    cout<<cnt[1]<<endl;
    while(--z){
        int p=rd(),q=rd();
        change(p,-1);
        change(q,-1);
        swap(a[p],a[q]);
        change(p,1);
        change(q,1);
        cout<<cnt[1]<<endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

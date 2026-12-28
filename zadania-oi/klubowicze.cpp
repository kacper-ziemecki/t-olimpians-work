// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Szukamy skojarzenia R z krawedzi hiperkostki, ktore razem z parami M tworzy jeden cykl. Ono zawsze istnieje
//    (twierdzenie Finka), a dowod indukcyjny daje algorytm.
// 2. Wybieramy bit, na ktorym rozni sie jakas para, i dzielimy kostke na dwie polowki. Osoby z pierwszej polowki, ktorych
//    partner jest w drugiej, laczymy tymczasowo dowolnie w pary i rozwiazujemy pierwsza polowke rekurencyjnie.
// 3. Po usunieciu par tymczasowych cykl rozpada sie na sciezki. Sciezka z a do b laczy ich partnerow a' i b' z drugiej
//    polowki, wiec tam tymczasowa para jest (a',b'). Rozwiazujemy druga polowke - calosc jest jednym cyklem.
// 4. Zlozonosc O(n*2^n). Po kazdym wywolaniu przywracamy prawdziwe pary.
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

const int N=1<<19;
int mate[N],R[N];

// wierzcholki podkostki: base | (podzbior dims)
template<typename F> void each(int base,int dims,F f){
    for(int s=dims;;s=(s-1)&dims){
        f(base|s);
        if(!s) break;
    }
}
void rec(int base,int dims){
    if((dims&(dims-1))==0){  // dwie osoby
        R[base]=base|dims;
        R[base|dims]=base;
        return;
    }
    int d=base^mate[base],last=-1;
    d&=-d;
    auto cross=[&](int x){ return (mate[x]^x)&d; };
    int sub=dims^d,half=base|d;
    each(base,sub,[&](int x){
        if(!cross(x)) return;
        if(last<0) last=x;
        else mate[x]=last, mate[last]=x, last=-1;
    });
    rec(base,sub);
    each(half,sub,[&](int y){ if(cross(y)) mate[mate[y]]=y; });
    // sciezki pierwszej polowki wyznaczaja tymczasowe pary w drugiej
    each(base,sub,[&](int a){
        if(!cross(a) || mate[mate[a]]!=a) return;
        int x=R[a];
        while(!cross(x)) x=R[mate[x]];
        int p=mate[a],q=mate[x];
        mate[p]=q;
        mate[q]=p;
    });
    rec(half,sub);
    each(base,sub,[&](int a){ if(cross(a)) mate[mate[a]]=a; });
}
void solve(){
    int n=rd();
    for(int i=0;i<1<<(n-1);i++){
        int a=rd(),b=rd();
        mate[a]=b;
        mate[b]=a;
    }
    rec(0,(1<<n)-1);
    string out;
    for(int i=0,x=0;i<1<<(n-1);i++,x=R[mate[x]]) out+=(i ? " " : "")+to_string(x)+' '+to_string(mate[x]);
    cout<<out<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

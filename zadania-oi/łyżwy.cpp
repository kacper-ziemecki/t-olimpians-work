// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Z twierdzenia Halla: wystarczy sprawdzac przedzialy rozmiarow stop [l,r]. Osoby z tego przedzialu
//    moga uzyc rozmiarow l..r+d, wiec potrzeba: suma x_l..x_r <= (r-l+1+d)*k.
// 2. Po przeniesieniu: suma (x_i - k) na kazdym przedziale ma byc <= d*k.
// 3. Wystarczy znac najwieksza sume spojnego fragmentu - trzyma ja drzewo przedzialowe
//    (suma, najlepszy prefiks, najlepszy sufiks, najlepszy fragment).
// 4. Kazde zdarzenie to jedna zmiana w punkcie: O(log n).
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
inline int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && c!='-' && (c<'0' || c>'9')) c=g();
    if(c=='-') neg=true, c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

struct Node{ ll sum,pre,suf,best; };
Node t[1<<19];

void solve(){
    int n=rd(),m=rd();
    ll k=rd(),d=rd();
    int base=1;
    while(base<n-d) base*=2;
    for(int i=0;i<n-d;i++) t[base+i]={-k,0,0,0};
    auto pull=[&](int v){
        Node &a=t[2*v],&b=t[2*v+1];
        t[v]={a.sum+b.sum, max(a.pre,a.sum+b.pre), max(b.suf,b.sum+a.suf), max({a.best,b.best,a.suf+b.pre})};
    };
    for(int v=base-1;v>=1;v--) pull(v);
    while(m--){
        int v=base+rd()-1;
        t[v].sum+=rd();
        t[v].pre=t[v].suf=t[v].best=max(0LL,t[v].sum);
        for(v/=2;v;v/=2) pull(v);
        cout<<(t[1].best<=d*k ? "TAK\n" : "NIE\n");
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

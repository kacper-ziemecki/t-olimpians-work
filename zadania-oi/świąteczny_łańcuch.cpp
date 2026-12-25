// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Lampki, ktore musza miec ten sam kolor, laczymy w zbiory - wynik to liczba zbiorow.
// 2. Dla kazdego k trzymamy osobna strukture find-union: polaczenie i z j na poziomie k znaczy, ze fragmenty dlugosci 2^k
//    zaczynajace sie w i oraz j sa rowne. Wymaganie o dlugosci l to dwa (zachodzace) polaczenia na poziomie log(l).
// 3. Schodzac z poziomu k na k-1, kazdy element laczymy z jego reprezentantem: i z r oraz i+2^(k-1) z r+2^(k-1).
// 4. Na poziomie 0 zostaja polaczone pojedyncze lampki. Razem O((n log n + m) * alfa).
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

const int N=500005;
int p[N],up[N];

int find_(int x){
    while(p[x]!=x) x=p[x]=p[p[x]];
    return x;
}
void unite(int a,int b){
    p[find_(a)]=find_(b);
}
void solve(){
    int n=rd(),m=rd();
    vector<pii> q[20];
    while(m--){
        int a=rd(),b=rd(),l=rd(),k=31-__builtin_clz(l);
        q[k].pb({a,b});
        q[k].pb({a+l-(1<<k),b+l-(1<<k)});
    }
    for(int i=1;i<=n;i++) up[i]=i;
    for(int k=19;k>=0;k--){
        // up - reprezentanci z poziomu k+1
        for(int i=1;i<=n;i++) p[i]=i;
        for(int i=1;i<=n;i++) if(up[i]!=i) unite(i,up[i]), unite(i+(1<<k),up[i]+(1<<k));
        for(auto& [a,b]:q[k]) unite(a,b);
        for(int i=1;i<=n;i++) up[i]=find_(i);
    }
    int res=0;
    for(int i=1;i<=n;i++) res+=up[i]==i;
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

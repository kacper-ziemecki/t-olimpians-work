// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zapytania obslugujemy od najwiekszej masy, dokladajac mosty o limicie co najmniej w.
// 2. Liczba par polaczonych to suma s(s-1)/2 po spojnych skladowych (find & union).
// 3. W drzewie trasa jest jedyna, wiec trasa nie jest urzekajaca <=> wszystkie jej mosty sa zwykle.
// 4. Wynik = pary polaczone wszystkimi mostami minus pary polaczone samymi zwyklymi mostami (drugie find & union).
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

struct dsu{
    vector<int> p;
    ll pairs=0;
    dsu(int n):p(n+1,-1){}
    int fnd(int x){
        while(p[x]>=0){ if(p[p[x]]>=0) p[x]=p[p[x]]; x=p[x]; }
        return x;
    }
    void uni(int a,int b){
        a=fnd(a), b=fnd(b);
        if(a==b) return;
        if(p[a]>p[b]) swap(a,b);
        pairs+=(ll)p[a]*p[b];                // nowe pary: iloczyn rozmiarow
        p[a]+=p[b];
        p[b]=a;
    }
};

void solve(){
    int n=rd(),q=rd();
    vector<array<int,4>> e(n-1);
    for(auto &[m,u,v,a]:e) u=rd(), v=rd(), m=rd(), a=rd();
    sort(e.rbegin(),e.rend());
    vector<pii> w(q);
    for(int i=0;i<q;i++) w[i]={rd(),i};
    sort(w.rbegin(),w.rend());
    vector<ll> ans(q);
    dsu A(n),Z(n);                           // wszystkie mosty, zwykle mosty
    size_t j=0;
    for(auto [x,i]:w){
        for(;j<e.size() && e[j][0]>=x;j++){
            A.uni(e[j][1],e[j][2]);
            if(!e[j][3]) Z.uni(e[j][1],e[j][2]);
        }
        ans[i]=A.pairs-Z.pairs;
    }
    for(ll x:ans) cout << x << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Prefiks p=uv i sufiks s=vu, wiec u jest jednoczesnie prefiksem i sufiksem calego napisu t (dlugosc i),
//    a v jest prefiksem i sufiksem srodka, ktory zostaje po obcieciu i liter z obu stron.
// 2. Niech L(i) to dlugosc najdluzszego takiego v (nienachodzacego na siebie). Obciecie liter z obu koncow daje
//    L(i) <= L(i+1)+2.
// 3. Idziemy z i od n/2 w dol: zwiekszamy L o 2 i zmniejszamy, dopoki fragmenty sie nie zgadzaja. Razem O(n) porownan.
// 4. Porownania robimy haszami. Wynik to najwieksze i+L(i) wsrod i, dla ktorych zgadza sie u.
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

const int N=1000005;
const ll M[2]={1000000007,998244353};
int h[2][N],pw[2][N];

void build(const string& s){
    mt19937 rng(chrono::steady_clock::now().time_since_epoch().count());
    for(int k=0;k<2;k++){
        ll base=1000+rng()%900000000;
        pw[k][0]=1;
        for(int i=0;i<(int)s.size();i++){
            h[k][i+1]=(h[k][i]*base+s[i])%M[k];
            pw[k][i+1]=pw[k][i]*base%M[k];
        }
    }
}
// czy fragmenty dlugosci len od pozycji a i b sa rowne
bool same(int a,int b,int len){
    for(int k=0;k<2;k++)
        if((h[k][a+len]-h[k][b+len]-(ll)(h[k][a]-h[k][b])*pw[k][len])%M[k]) return false;
    return true;
}

void solve(){
    int n;
    string t;
    cin>>n>>t;
    build(t);
    int res=0,L=0;
    for(int i=n/2;i>=0;i--){
        L=min(L+2,n/2-i);
        while(L && !same(i,n-i-L,L)) L--;
        if(i+L>res && same(0,n-i,i)) res=i+L;
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

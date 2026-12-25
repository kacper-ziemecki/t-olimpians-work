// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Jesli wszyscy moga sie spotkac po t dniach, to moga tez po t+1 (dalej ida razem). Mozna wiec
//    szukac najmniejszego t podwajaniem.
// 2. Macierz A^t (logiczna) mowi, kto gdzie moze byc po t dniach. Spotkanie jest mozliwe, gdy
//    iloczyn (AND) wierszy miejsc startowych jest niepusty.
// 3. Liczymy A^(2^j) i od najwiekszych poteg dokladamy te, po ktorych spotkanie jeszcze nie jest
//    mozliwe. Po okolo 2n^2 dniach nic nowego sie nie pojawi, wiec wystarcza potegi do 2^18.
// 4. Mnozenie macierzy na bitsetach: O(n^3/32).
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

typedef bitset<250> B;
int n;

vector<B> mul(const vector<B> &a,const vector<B> &b){
    vector<B> c(n);
    for(int i=0;i<n;i++)
        for(int j=0;j<n;j++) if(a[i][j]) c[i]|=b[j];
    return c;
}

void solve(){
    int m,k;
    cin>>n>>m>>k;
    vector<int> s(k);
    for(int &x:s) cin>>x, x--;
    vector<vector<B>> pw(1,vector<B>(n));
    while(m--){
        int a,b;
        cin>>a>>b;
        pw[0][a-1][b-1]=1;
    }
    for(int j=0;j<18;j++) pw.pb(mul(pw[j],pw[j]));
    auto meet=[&](const vector<B> &a){
        B x;
        x.set();
        for(int v:s) x&=a[v];
        return x.any();
    };
    vector<B> cur(n);
    for(int i=0;i<n;i++) cur[i][i]=1;
    if(meet(cur)){ cout<<"TAK"<<endl<<0<<endl; return; }
    int t=0;
    for(int j=18;j>=0;j--){
        auto nw=mul(cur,pw[j]);
        if(!meet(nw)) cur=nw, t+=1<<j;
    }
    if(t==(1<<19)-1) cout<<"NIE"<<endl;
    else cout<<"TAK"<<endl<<t+1<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

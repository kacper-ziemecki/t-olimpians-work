// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Optymalny wynik sklada sie tylko z wartosci -1, 0, 1, a operacje mozna wykonywac od lewej do prawej.
// 2. dp[q] = najmniejszy koszt, gdy ostatni element ma koncowo wartosc q.
// 3. Przejscia dla elementu x i poprzedniej wartosci p:
//    - p=-1: x mozna obnizyc do dowolnego q z [-1,x] kosztem x-q,
//    - p=0: x sie nie zmienia, wiec potrzeba x>=0,
//    - p=1: podnosimy x do 1 kosztem 1-x.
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

void solve(){
    int n=rd();
    // indeksy przesuniete o 1: wartosc q to pozycja q+1
    array<int,3> dp={INF,INF,INF};
    dp[rd()+1]=0;
    for(int i=1;i<n;i++){
        int x=rd()+1;
        array<int,3> nw={INF,INF,INF};
        for(int q=0;q<=x;q++) nw[q]=min(INF,dp[0]+x-q);
        if(x>=1) nw[x]=min(nw[x],dp[1]);
        nw[2]=min(nw[2],dp[2]+2-x);
        dp=nw;
    }
    int res=*min_element(dp.begin(),dp.end());
    if(res>=INF) cout<<"BRAK\n";
    else cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

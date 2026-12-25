// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. W przedziale dni temperatura mogla byc niemalejaca wtedy i tylko wtedy, gdy dla kazdych i<j jest x_i<=y_j.
// 2. Uzywamy dwoch wskaznikow: po dodaniu dnia j przesuwamy poczatek, dopoki maksimum x w oknie przekracza y_j.
// 3. Maksimum trzymamy w kolejce malejacych wartosci x. Razem O(n).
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

int x[1000005],q[1000005];

void solve(){
    int n=rd(),start=1,res=0,head=0,tail=0;
    for(int j=1;j<=n;j++){
        x[j]=rd();
        int y=rd();
        while(tail>head && x[q[tail-1]]<=x[j]) tail--;
        q[tail++]=j;
        while(x[q[head]]>y) start=q[head++]+1;
        res=max(res,j-start+1);
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. p_i = max po j z (h_j + ceil(sqrt|i-j|)) - h_i. Liczymy osobno j<=i i (po odwroceniu ciagu) j>=i.
// 2. Pierwiastek jest wklesly: gdy j1<j2<=i i j2 jest lepsze dla i, to jest lepsze tez dla wiekszych i.
//    Najlepsze j nie maleje wiec wraz z i.
// 3. Dziel i zwyciezaj: dla srodkowego i przegladamy caly przedzial kandydatow, a jego najlepsze j dzieli
//    kandydatow dla lewej i prawej polowy. Razem O(n log n).
// 4. Bledy liczb rzeczywistych nie szkodza: sqrt(d) jest calkowity albo odlegly od calkowitych o ponad 0.0007.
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

const int N=500005;
int n,h[N],p[N];
double sq[N];

// odpowiedzi dla i z [l,r], gdy najlepsze j lezy w [a,b]
void go(int l,int r,int a,int b){
    if(l>r) return;
    int i=(l+r)/2,best=a;
    double val=-1;
    for(int j=a;j<=min(i,b);j++) if(h[j]+sq[i-j]>val) val=h[j]+sq[i-j], best=j;
    p[i]=max(p[i],(int)ceil(val-1e-5)-h[i]);
    go(l,i-1,a,best);
    go(i+1,r,best,b);
}

void solve(){
    n=rd();
    for(int i=0;i<n;i++) h[i]=rd(), sq[i]=sqrt(i);
    for(int t=0;t<2;t++){
        go(0,n-1,0,n-1);
        reverse(h,h+n);
        reverse(p,p+n);
    }
    for(int i=0;i<n;i++) cout<<p[i]<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

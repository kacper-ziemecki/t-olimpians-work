// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Odcinek to przedzial katow. Wybieramy co najwyzej k katow tak, by zaden przedzial nie zawieral dwoch z nich,
//    i maksymalizujemy liczbe trafionych przedzialow.
// 2. Wystarczy strzelac w konce odcinkow, czyli w co najwyzej 2n katow. Sortujemy je iloczynem wektorowym.
// 3. c[x] - liczba przedzialow zawierajacych x, L[x] - najmniejszy poczatek takiego przedzialu (albo x).
//    Poprzedni strzal musi byc przed L[x].
// 4. dp[j][x] = c[x] + max(dp[j-1][y] dla y<L[x]). Z maksimum prefiksowym to O(k*n).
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

const int N=1000005;
int x[N],y[N],ord[N],id[N],c[N],L[N],dp[2][N];

void solve(){
    int k=rd(),n=rd();
    for(int i=0;i<2*n;i++) x[i]=rd(), y[i]=rd(), ord[i]=i;
    auto cmp=[](int a,int b){ return (ll)x[a]*y[b]>(ll)x[b]*y[a]; };
    sort(ord,ord+2*n,cmp);
    int m=0;  // liczba roznych katow
    for(int i=0;i<2*n;i++){
        if(i && cmp(ord[i-1],ord[i])) m++;
        id[ord[i]]=m;
    }
    m++;
    iota(L,L+m,0);
    for(int i=0;i<n;i++){
        int a=id[2*i],b=id[2*i+1];
        if(a>b) swap(a,b);
        c[a]++, c[b+1]--;
        L[b]=min(L[b],a);
    }
    for(int i=1;i<m;i++) c[i]+=c[i-1];
    for(int i=m-2;i>=0;i--) L[i]=min(L[i],L[i+1]);
    // dp[.][i] - najlepszy wynik dla strzalow w katy 0..i-1
    while(k--){
        for(int i=0;i<m;i++) dp[1][i+1]=max(dp[1][i],c[i]+dp[0][L[i]]);
        swap(dp[0],dp[1]);
    }
    cout<<dp[0][m]<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

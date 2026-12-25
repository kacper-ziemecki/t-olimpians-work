// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pociagi jezdza grupami: grupa jedzie w dol co minute, potem cala wraca co minute.
//    Czasy przyjazdow poprawiamy tak, by byly rozne: t[i] = max(t[i], t[i-1]+1).
// 2. dp[j] - najwczesniejszy powrot pierwszych j pociagow. Gdy ostatnia grupa to i+1..j:
//    dp[j] = max(t[j], dp[i]+(j-i-1)) + 2s + (j-i-1).
// 3. Niech P to najwieksze i, dla ktorego dp[i]-i <= t[j]-j+1 (decyduje t[j]). Wsrod takich i najlepsze jest najwieksze.
//    Obie strony nierownosci sa niemalejace, wiec P tylko rosnie.
// 4. Dla i>P koszt to dp[i]-2i + 2(j-1) + 2s, wiec trzymamy minimum dp[i]-2i w kolejce monotonicznej. Razem O(n).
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

ll dp[1000005],v[1000005];
int q[1000005];

void solve(){
    int n=rd();
    ll s=rd(),t=-1;
    int p=0,b=0,e=0;  // p - wskaznik P, q[b..e-1] - kolejka dla i>p
    for(int j=1;j<=n;j++){
        t=max((ll)rd(),t+1);
        while(p+1<j && dp[p+1]-(p+1)<=t-j+1) p++;
        while(b<e && q[b]<=p) b++;
        dp[j]=t+2*s+j-p-1;
        if(b<e) dp[j]=min(dp[j],v[q[b]]+2*(j-1)+2*s);
        v[j]=dp[j]-2*j;
        while(b<e && v[q[e-1]]>=v[j]) e--;
        q[e++]=j;
    }
    cout<<dp[n]<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

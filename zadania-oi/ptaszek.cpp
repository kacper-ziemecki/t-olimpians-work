// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. dp[i] = min po j z [i-k,i-1] z dp[j] + (d[j]<=d[i]).
// 2. Koszt przejscia to 0 lub 1, wiec zawsze oplaca sie j z najmniejszym dp, a przy remisie z najwyzszym drzewem.
// 3. Takie j daje kolejka monotoniczna: O(n) na kazdego ptaszka.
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

int d[1000005],dp[1000005],q[1000005];

void solve(){
    int n=rd();
    for(int i=0;i<n;i++) d[i]=rd();
    int t=rd();
    while(t--){
        int k=rd(),b=0,e=1;
        q[0]=0;
        for(int i=1;i<n;i++){
            if(q[b]<i-k) b++;
            int j=q[b];
            dp[i]=dp[j]+(d[j]<=d[i]);
            while(e>b && (dp[q[e-1]]>dp[i] || (dp[q[e-1]]==dp[i] && d[q[e-1]]<=d[i]))) e--;
            q[e++]=i;
        }
        cout<<dp[n-1]<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

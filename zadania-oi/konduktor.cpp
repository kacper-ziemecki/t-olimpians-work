// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Jesli poprzednia kontrola byla za stacja l, a teraz kontrolujemy za stacja i, to nowi sa pasazerowie,
//    ktorzy wsiedli na stacjach l+1..i i wysiadaja po i.
// 2. S[a][i] = liczba pasazerow, ktorzy wsiedli na stacjach <=a i wysiadaja po i. Nowych jest S[i][i]-S[l][i].
// 3. dp[j][i] = najwiecej skontrolowanych przy j kontrolach, z ktorych ostatnia jest za stacja i.
// 4. dp[j][i] = max po l<i z dp[j-1][l] + S[i][i] - S[l][i]. Razem O(k*n^2).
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

int S[605][605],dp[55][605],from[55][605];

void solve(){
    int n,k;
    cin>>n>>k;
    for(int a=1;a<n;a++){
        for(int b=a+1;b<=n;b++) cin>>S[a][b-1];          // jada jeszcze za stacja b-1, ale nie za b
        for(int i=n-1;i>=1;i--) S[a][i]+=S[a][i+1];      // teraz: wysiadajacy po stacji i (uzywamy tylko i>=a)
    }
    for(int a=1;a<n;a++) for(int i=a;i<n;i++) S[a][i]+=S[a-1][i];
    for(int j=1;j<=k;j++)
        for(int i=j;i<n;i++){
            dp[j][i]=-1;
            for(int l=j-1;l<(j==1?1:i);l++){
                int c=dp[j-1][l]+S[i][i]-S[l][i];
                if(c>dp[j][i]) dp[j][i]=c, from[j][i]=l;
            }
        }
    int i=max_element(dp[k]+k,dp[k]+n)-dp[k];
    vector<int> res;
    for(int j=k;j>=1;j--) res.pb(i), i=from[j][i];
    reverse(res.begin(),res.end());
    for(int j=0;j<k;j++) cout<<res[j]<<(j+1<k?' ':'\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

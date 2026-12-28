// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zapisujemy n w systemie czworkowym i idziemy od najmniej znaczacej cyfry z przeniesieniem c (0 lub 1).
// 2. Dla cyfry z przeniesieniem v=d+c sa dwie mozliwosci: v odwaznikow na prawej szalce (przeniesienie 0)
//    albo 4-v na lewej obok zlota (przeniesienie 1). Innych nie oplaca sie brac.
// 3. dp[c] = (najmniejsza liczba odwaznikow, liczba sposobow). Przy remisie sposoby sie dodaja.
// 4. Na koncu przeniesienie 1 to jeszcze jeden odwaznik na prawej szalce.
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

typedef pair<int,long long> pil;
const int MOD=1000000000;

// laczy dwa wyniki: mniej odwaznikow wygrywa, remis sumuje sposoby
void upd(pil &a,int cost,long long ways){
    if(cost<a.first) a={cost,ways};
    else if(cost==a.first) a.second=(a.second+ways)%MOD;
}

void solve(){
    string s;
    cin >> s;
    vector<int> big;                       // liczba w systemie 10^9, od najbardziej znaczacej
    for(int i=s.size();i>0;i-=9) big.pb(stoi(s.substr(max(0,i-9),min(i,9))));
    reverse(big.begin(),big.end());
    const int INF=1e9;
    pil dp[2]={{0,1},{INF,0}};
    for(size_t st=0;st<big.size();){
        long long r=0;                     // kolejna cyfra czworkowa = reszta z dzielenia przez 4
        for(size_t i=st;i<big.size();i++){
            r=r*MOD+big[i];
            big[i]=r/4;
            r%=4;
        }
        while(st<big.size() && !big[st]) st++;
        pil nd[2]={{INF,0},{INF,0}};
        for(int c=0;c<2;c++) if(dp[c].first<INF){
            int v=r+c;
            upd(nd[0],dp[c].first+v,dp[c].second);
            upd(nd[1],dp[c].first+4-v,dp[c].second);
        }
        dp[0]=nd[0]; dp[1]=nd[1];
    }
    upd(dp[0],dp[1].first+1,dp[1].second);
    cout << dp[0].second%MOD << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

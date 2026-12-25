// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dla ustalonych k kolumn najtaniej jest wyrownac je do mediany.
// 2. Koszt = med*(ile mniejszych) - (ich suma) + (suma reszty) - med*(ile reszty).
// 3. Przesuwamy okno dlugosci k. Dwa drzewa Fenwicka po wysokosciach (ile klockow i ich suma) pozwalaja
//    w O(log) znalezc mediane oraz liczbe i sume mniejszych jednym zejsciem po potegach dwojki.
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

const int M=1<<20;
int h[100005],c[M+1];
long long s[M+1];
void add(int x,int w){
    for(int i=x+1;i<=M;i+=i&-i) c[i]+=w, s[i]+=w*x;
}

void solve(){
    int n,k;
    cin >> n >> k;
    long long best=LLONG_MAX,all=0;
    int st=0,med=0;
    for(int i=0;i<n;i++){
        cin >> h[i];
        add(h[i],1); all+=h[i];
        if(i>=k) add(h[i-k],-1), all-=h[i-k];
        if(i<k-1) continue;
        // najwieksza pozycja, do ktorej jest mniej niz (k+1)/2 klockow
        int pos=0,cnt=0;
        long long sum=0;
        for(int b=M/2;b;b/=2) if(cnt+c[pos+b]<(k+1)/2) pos+=b, cnt+=c[pos], sum+=s[pos];
        long long cost=(long long)pos*cnt-sum+(all-sum)-(long long)pos*(k-cnt);
        if(cost<best) best=cost, st=i-k+1, med=pos;
    }
    for(int i=st;i<st+k;i++) h[i]=med;
    cout << best << endl;
    for(int i=0;i<n;i++) cout << h[i] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

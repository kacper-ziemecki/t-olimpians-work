// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Odwracamy czas: ostatni ruch dotyczy klockow lezacych obok siebie, wiec szukamy spojnych grup k+1 klockow
//    z jednym czarnym, usuwamy je i sklejamy reszte.
// 2. Robi to stos: wkladamy klocki po kolei, a gdy k+1 gornych ma dokladnie jeden czarny, zdejmujemy je jako ruch.
// 3. Grupa zdjeta wczesniej lezy wewnatrz grup zdjetych pozniej, wiec ruchy wypisujemy w odwrotnej kolejnosci.
// 4. Czarne liczymy sumami prefiksowymi na stosie.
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

int st[1000005],black[1000005];

void solve(){
    int n,k;
    string s;
    cin>>n>>k>>s;
    vector<int> res;
    int top=0;
    for(int i=1;i<=n;i++){
        st[++top]=i;
        black[top]=black[top-1]+(s[i-1]=='c');
        if(top>k && black[top]-black[top-k-1]==1)
            for(int j=0;j<=k;j++) res.pb(st[top--]);
    }
    // cala lista od konca: grupy w odwrotnej kolejnosci, numery w grupie rosnaco
    for(int i=n-1;i>=0;i--) cout<<res[i]<<(i%(k+1) ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

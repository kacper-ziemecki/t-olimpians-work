// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. n plakatow (po jednym na budynek) zawsze wystarcza.
// 2. Plakat oszczedzamy, gdy dwa budynki o tej samej wysokosci nie maja miedzy soba nizszego:
//    wtedy jeden plakat siega od jednego do drugiego.
// 3. Stos rosnacych wysokosci: zdejmujemy wyzsze; gdy na szczycie jest rowna wysokosc, nic nie doplacamy.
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

void solve(){
    int n,d,w,res=0;
    cin >> n;
    vector<int> s;
    while(n--){
        cin >> d >> w;
        while(!s.empty() && s.back()>w) s.pop_back();
        if(s.empty() || s.back()<w) s.pb(w), res++;
    }
    cout << res << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

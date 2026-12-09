// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Redakcja (red) - XI OIG, zawody indywidualne (próbne), etap II

    Obserwacje:
    1. Ciekawy fragment długości k zawiera dokładnie liczby 1..k, więc dla każdego k jest co najwyżej
       jeden kandydat: najmniejszy przedział zawierający pozycje liczb 1..k.
    2. Trzymamy L = min, R = max pozycji liczb 1..k. Fragment jest ciekawy wtedy i tylko wtedy,
       gdy R - L + 1 == k (liczby są różne, więc wtedy w środku nie ma nic innego).
    Złożoność: O(n).
*/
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
    int n;
    cin >> n;
    vector<int> pos(n + 1);
    for(int i = 1; i <= n; i++){
        int a;
        cin >> a;
        pos[a] = i;
    }
    int L = n + 1, R = 0, wynik = 0;
    for(int k = 1; k <= n; k++){
        L = min(L, pos[k]);
        R = max(R, pos[k]);
        if(R - L + 1 == k) wynik++;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

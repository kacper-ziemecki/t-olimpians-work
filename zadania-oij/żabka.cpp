// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Żabka (zabka) - X OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Skok x -> 2x lub 2x + 1 to dopisanie bitu na końcu zapisu binarnego x.
    2. Z a da się dojść do b wtedy i tylko wtedy, gdy zapis binarny a jest prefiksem zapisu b:
       usuwamy ostatnie bity b, dopóki b > a, i sprawdzamy, czy b == a.
    Złożoność: O(log b) na zapytanie.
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
    int t;
    cin >> t;
    while(t--){
        unsigned long long a, b;
        cin >> a >> b;
        while(b > a) b >>= 1;
        cout << (a == b ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

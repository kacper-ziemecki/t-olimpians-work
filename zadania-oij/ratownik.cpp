// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ratownik (rat) - VI OIG, etap I

    Obserwacje:
    1. Dziecko jest niewidoczne, gdy jego odległość od ratownika jest większa niż k.
    2. Porównujemy kwadraty odległości na liczbach całkowitych: dx^2 + dy^2 > k^2.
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
    long long n, k, x, y;
    cin >> n >> k >> x >> y;
    int wynik = 0;
    for(int i = 0; i < n; i++){
        long long a, b;
        cin >> a >> b;
        if((a - x) * (a - x) + (b - y) * (b - y) > k * k) wynik++;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

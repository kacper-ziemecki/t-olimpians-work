// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Liczby doskonałe (doskonale) - IX OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Liczb doskonałych nie większych niż 10^19 jest tylko 8 (parzyste liczby doskonałe to
       2^(p-1) (2^p - 1) dla liczb pierwszych Mersenne'a 2^p - 1, nieparzystych nie znamy):
       6, 28, 496, 8128, 33550336, 8589869056, 137438691328, 2305843008139952128.
    2. 10^19 nie mieści się w long long, więc porównujemy liczby jako napisy.
    Złożoność: O(N).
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
    const set<string> doskonale = {"6", "28", "496", "8128", "33550336", "8589869056",
                                   "137438691328", "2305843008139952128"};
    int n, wynik = 0;
    cin >> n;
    for(int i = 0; i < n; i++){
        string x;
        cin >> x;
        wynik += doskonale.count(x);
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

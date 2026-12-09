// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Jaś (jas) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Trzymamy najmniejszą (lo) i największą (hi) jeszcze niewypisaną liczbę.
    2. W wierszach nieparzystych (licząc od 1) zaczynamy od lo, w parzystych od hi i dalej
       naprzemiennie - czyli pole (i, j) bierze lo, gdy i + j jest parzyste (od 0).
    3. Wypisujemy do 10^6 liczb - budujemy cały wynik w jednym napisie.
    Złożoność: O(N^2).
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
    long long n;
    cin >> n;
    long long lo = 1, hi = n * n;
    string out;
    for(int i = 0; i < n; i++)
        for(int j = 0; j < n; j++){
            long long x = ((i + j) % 2 == 0) ? lo++ : hi--;
            out += to_string(x);
            out += (j + 1 < n ? ' ' : '\n');
        }
    cout << out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

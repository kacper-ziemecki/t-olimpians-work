// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Mistrzostwa w Palindromicznych Zadaniach (mwpz) - X OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Słowo długości n ma co najwyżej n różnych niepustych podsłów-palindromów (każda kolejna litera
       dokłada najwyżej jeden nowy palindrom - najdłuższy palindromiczny sufiks).
    2. Słowo a^(n-k+1) + (k-1 różnych nowych liter) osiąga n: palindromy a, aa, ..., a^(n-k+1) oraz każda
       z pozostałych k - 1 liter. Ma też dokładnie k różnych liter.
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
    int n, k;
    cin >> n >> k;
    string s(n - k + 1, 'a');
    for(int i = 1; i < k; i++) s += char('a' + i);
    cout << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Literki (literki) - X OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Każdy ruch zużywa po jednej literze O, I oraz G.
    2. Wynik to min(liczba O, liczba I, liczba G).
    Złożoność: O(|s|).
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
    string s;
    cin >> s;
    int o = count(s.begin(), s.end(), 'O');
    int i = count(s.begin(), s.end(), 'I');
    int g = count(s.begin(), s.end(), 'G');
    cout << min({o, i, g}) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Sejf (sej) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Zamiany wierszy i kolumn są niezależne: wystarczy pamiętać permutację wierszy W
       (który pierwotny wiersz jest na danej pozycji) i permutację kolumn K.
    2. Na polu (a, b) stoi (W[a] - 1) * n + K[b] (do 10^12, więc long long).
    Złożoność: O(n + m).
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
    int n, m;
    cin >> n >> m;
    vector<int> W(n + 1), K(n + 1);
    iota(W.begin(), W.end(), 0);
    iota(K.begin(), K.end(), 0);
    while(m--){
        char op;
        int a, b;
        cin >> op >> a >> b;
        if(op == 'W') swap(W[a], W[b]);
        else if(op == 'K') swap(K[a], K[b]);
        else cout << (long long)(W[a] - 1) * n + K[b] << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

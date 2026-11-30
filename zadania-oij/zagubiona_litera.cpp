// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zagubiona litera (zag) - XVI OIJ, III etap (sesja próbna)

    Obserwacje:
    1. Na wejściu jest 25 różnych liter z 26, więc brakuje dokładnie jednej.
    2. Zaznaczamy litery, które wystąpiły, i wypisujemy jedyną niezaznaczoną.
    Złożoność: O(26).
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
    vector<bool> seen(26, false);
    for(char c : s) seen[c - 'A'] = true;
    for(int i = 0; i < 26; i++)
        if(!seen[i]) cout << char('A' + i) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

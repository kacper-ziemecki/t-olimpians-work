// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Koncert (kon) - XI OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Usuwając literę s[i], na pozycji i dostajemy s[i+1]. Wynik jest mniejszy niż przy usunięciu
       późniejszej litery dokładnie wtedy, gdy s[i] > s[i+1].
    2. Usuwamy więc pierwszą literę, po której stoi mniejsza; jeśli słowo jest niemalejące,
       usuwamy ostatnią literę.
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
    string s;
    cin >> n >> s;
    int k = n - 1; // domyślnie ostatnia litera
    for(int i = 0; i + 1 < n; i++)
        if(s[i] > s[i + 1]){ k = i; break; }
    s.erase(k, 1);
    cout << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

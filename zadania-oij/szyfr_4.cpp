// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Szyfr (szy) - III OIG, etap I

    Obserwacje:
    1. Szyfr Cezara zachowuje liczności liter (tylko je przemianowuje), więc najczęstsza
       litera szyfrogramu to zaszyfrowana litera c (jedyna najczęstsza w oryginale).
    2. Przesunięcie = (najczęstsza - c) mod 26; każdą literę cofamy o nie.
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
    char c;
    string s;
    cin >> n >> c >> s;
    int cnt[26] = {0};
    for(char x : s) cnt[x - 'A']++;
    int naj = max_element(cnt, cnt + 26) - cnt;
    int przes = (naj - (c - 'A') + 26) % 26;
    for(char &x : s) x = 'A' + (x - 'A' - przes + 26) % 26;
    cout << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

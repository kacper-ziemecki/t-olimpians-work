// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Nawiasy (naw) - V OIG, etap III

    Obserwacje:
    1. Niech dp[i] = liczba poprawnych fragmentów kończących się na pozycji i. Jeśli s[i] = ')'
       zamyka nawias otwarty na pozycji j (para ze stosu), to poprawne fragmenty kończące
       się w i to s[j..i] oraz s[k..i] dla każdego poprawnego s[k..j-1]: dp[i] = 1 + dp[j-1].
    2. Na stosie trzymamy pozycje niesparowanych '('; ')' przy pustym stosie nic nie zamyka
       (dp = 0) i nic przez niego nie przechodzi.
    3. Wynik to suma dp - do ok. n^2 / 8, więc long long.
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
    n = s.size();
    vector<int> dp(n + 1, 0), stos; // dp przesunięte o 1: dp[i + 1] dla pozycji i
    stos.reserve(n);
    long long wynik = 0;
    for(int i = 0; i < n; i++){
        if(s[i] == '(') stos.pb(i);
        else if(!stos.empty()){
            int j = stos.back();
            stos.pop_back();
            dp[i + 1] = 1 + dp[j]; // dp[j] = poprawne fragmenty kończące się tuż przed j
            wynik += dp[i + 1];
        }
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Monety (mon) - V OIG, etap II

    Obserwacje:
    1. Wkładamy monety od największej. Moneta k mieści się w przegrodach o a_i >= k;
       wszystkie większe monety (n - k sztuk) zajęły już przegrody z tego samego zbioru
       (bo a_i >= większa moneta > k).
    2. Liczba wyborów dla monety k to cnt(a_i >= k) - (n - k), niezależnie od wcześniejszych
       wyborów, więc wynik to iloczyn tych liczb (0, gdy któraś jest <= 0).
    3. cnt liczymy tablicą zliczającą i sumami sufiksowymi - pamięć O(n) intów.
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

const long long MOD = 1e9 + 7;

void solve(){
    int n;
    cin >> n;
    vector<int> cnt(n + 2, 0);
    for(int i = 0; i < n; i++){ int a; cin >> a; cnt[a]++; }
    long long wynik = 1;
    int wieksze = 0; // liczba przegród o a_i >= k
    for(int k = n; k >= 1; k--){
        wieksze += cnt[k];
        long long wybor = wieksze - (n - k); // wolne przegrody, do których mieści się moneta k
        if(wybor <= 0){ wynik = 0; break; }
        wynik = wynik * wybor % MOD;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

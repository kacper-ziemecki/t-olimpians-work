// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Trójkąt (tro) - XI OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Części o sumie S tworzą trójkąt wtedy i tylko wtedy, gdy każda jest < S/2
       (x < y + z  <=>  2x < S). Porównujemy na liczbach całkowitych: 2x < S.
    2. Łamiemy po prefiksach P[i] < P[j] (1 <= i < j < n): A = P[i], B = P[j] - P[i], C = S - P[j].
       Warunki: 2P[i] < S, 2P[j] > S, 2P[j] < 2P[i] + S.
    3. P rośnie ściśle, więc dla każdego j dobre i tworzą przedział - liczymy go wyszukiwaniem
       binarnym (lower_bound). Wynik do ~2 * 10^10 - long long.
    Złożoność: O(n log n).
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
    cin >> n;
    vector<long long> P(n + 1, 0);
    for(int i = 1; i <= n; i++){
        long long a;
        cin >> a;
        P[i] = P[i - 1] + a;
    }
    long long S = P[n], wynik = 0;
    // D = podwojone prefiksy 2P[1..n-1] (rosnące)
    vector<long long> D;
    for(int i = 1; i < n; i++) D.pb(2 * P[i]);
    for(int j = 1; j < n; j++){
        long long dj = 2 * P[j];
        if(dj <= S) continue;
        // i: 2P[i] > dj - S  oraz  2P[i] < S
        long long lo = upper_bound(D.begin(), D.end(), dj - S) - D.begin();
        long long hi = lower_bound(D.begin(), D.end(), S) - D.begin();
        if(hi > lo) wynik += hi - lo;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

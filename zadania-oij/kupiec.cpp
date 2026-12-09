// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kupiec (kup) - IV OIG, etap II

    Obserwacje:
    1. Niech D_i = odległość (koszt przejazdu) od miasta 1 do miasta i. Kupno w i i sprzedaż
       w j daje zysk c_j - c_i - |D_j - D_i|.
    2. Dla j >= i zysk to (c_j - D_j) - (c_i - D_i): dla każdego j bierzemy najmniejsze
       c_i - D_i wśród i <= j. Dla j <= i zysk to (c_j + D_j) - (c_i + D_i): dla każdego i
       bierzemy największe c_j + D_j wśród j <= i.
    3. Para i = j daje zysk 0, więc wynik jest nieujemny. Wartości do ~2 * 10^9 - long long.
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
    cin >> n;
    vector<long long> c(n), D(n, 0);
    for(auto &x : c) cin >> x;
    for(int i = 1; i < n; i++){ long long p; cin >> p; D[i] = D[i - 1] + p; }
    long long wynik = 0, minA = LLONG_MAX, maxB = LLONG_MIN;
    for(int i = 0; i < n; i++){
        minA = min(minA, c[i] - D[i]);                  // kupno na lewo od sprzedaży
        wynik = max(wynik, (c[i] - D[i]) - minA);
        maxB = max(maxB, c[i] + D[i]);                  // sprzedaż na lewo od kupna
        wynik = max(wynik, maxB - (c[i] + D[i]));
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

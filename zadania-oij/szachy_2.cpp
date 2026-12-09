// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Szachy (sza) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. W każdej parze wież jedna stoi w wierszu o mniejszym numerze - przeglądamy wiersze od dołu
       i dla każdego pola szukamy najlepszej drugiej wieży w wierszach poniżej, w innej kolumnie.
    2. Wystarczy pamiętać najlepsze pole poniżej (v1, kolumna c1) oraz najlepsze pole w kolumnie
       różnej od c1 (v2): partner pola w kolumnie j to v1, jeśli c1 != j, a w przeciwnym razie v2.
    3. Sumy do 2 * 10^9 - long long.
    Złożoność: O(N * M).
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
    vector<vector<int>> a(n, vector<int>(m));
    for(auto &r : a) for(auto &x : r) cin >> x;
    long long v1 = -1, v2 = -1, wynik = 0;
    int c1 = -1;
    for(int i = n - 1; i >= 0; i--){
        for(int j = 0; j < m; j++){
            long long drugi = (c1 != j) ? v1 : v2; // najlepszy partner w wierszach poniżej
            if(drugi >= 0) wynik = max(wynik, a[i][j] + drugi);
        }
        for(int j = 0; j < m; j++){ // dokładamy wiersz i
            long long x = a[i][j];
            if(x > v1){
                if(c1 != j) v2 = v1;
                v1 = x; c1 = j;
            }
            else if(j != c1 && x > v2) v2 = x;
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

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Równoległobok (row) - XX OIJ, I etap

    Obserwacje:
    1. Wiersz numer i (licząc od 0) to i spacji, a po nich M gwiazdek. Dzięki temu każdy kolejny
       wiersz jest przesunięty o jedną pozycję w prawo względem poprzedniego.
    2. Wypisujemy N takich wierszy, bez spacji na końcu. Uwaga: w wyjaśnieniu przykładu N i M są
       zamienione - wejście "5 4" to 5 wierszy po 4 gwiazdki (tak jak w opisie wyjścia).
    3. Wyjście ma mniej niż 2 * 10^6 znaków, więc wystarczy zwykłe wypisywanie z szybkim I/O.
    Złożoność: O(N * (N + M)), czyli rozmiar wyjścia.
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
    string stars(m, '*'); // rząd M gwiazdek - taki sam w każdym wierszu
    for(int i = 0; i < n; i++)
        cout << string(i, ' ') << stars << endl; // i spacji przesunięcia, potem gwiazdki
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

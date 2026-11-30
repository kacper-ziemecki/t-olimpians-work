// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Złośliwiec (zlo) - XX OIJ, II etap, sesja próbna

    Obserwacje:
    1. Ciastek nie da się podzielić po równo między K gości <=> K nie dzieli N.
       Szukamy więc najmniejszego i największego K z przedziału [1, N], które NIE dzieli N.
    2. Maksimum: N dzieli samo siebie, ale N - 1 już nie (N mod (N - 1) = 1, bo N >= 3).
       Zatem największa odpowiedź to zawsze N - 1.
    3. Minimum: 1 dzieli wszystko, więc sprawdzamy po kolei K = 2, 3, 4, ...
       Jeśli 2, 3, ..., K - 1 dzielą N, to N jest podzielne przez NWW(2, ..., K - 1).
       NWW(1, ..., 43) > 10^18, więc pętla zatrzyma się najpóźniej na K = 43.
    Złożoność: O(1) (najwyżej kilkadziesiąt kroków pętli).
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

typedef long long ll;

void solve(){
    ll n;
    cin >> n;
    ll mn = 2;
    while(n % mn == 0) mn++;            // pierwsza liczba, która nie dzieli N (obs. 3)
    cout << mn << ' ' << n - 1 << endl; // największa to zawsze N - 1 (obs. 2)
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

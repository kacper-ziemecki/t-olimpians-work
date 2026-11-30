// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Parzysta suma (par) - XVIII OIJ, II etap (zadanie próbne)
    (plik z dopiskiem _2, bo parzysta_suma.cpp to inne zadanie o tej samej nazwie z XX OIJ)

    Obserwacje:
    1. Wszystkie liczby są dodatnie, więc opłaca się wziąć jak najwięcej - najlepiej wszystkie.
    2. Jeśli suma wszystkich jest parzysta, to jest wynik.
    3. Jeśli jest nieparzysta, to odrzucone liczby muszą mieć nieparzystą sumę, więc wśród nich jest
       liczba nieparzysta. Najmniej tracimy, odrzucając tylko najmniejszą liczbę nieparzystą
       (istnieje, bo suma jest nieparzysta). Może wyjść 0 - wtedy nic nie wybieramy.
    4. Suma do 2 * 10^11 - long long.
    Złożoność: O(N).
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
    int n;
    cin >> n;
    ll suma = 0;
    int minNiep = INT_MAX; // najmniejsza liczba nieparzysta
    for(int i = 0; i < n; i++){
        int x;
        cin >> x;
        suma += x;
        if(x % 2 == 1) minNiep = min(minNiep, x);
    }
    if(suma % 2 == 1) suma -= minNiep; // obs. 3
    cout << suma << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Sklep rybny (ryb) - XIX OIJ, I etap

    Obserwacje:
    1. Kupując x kg płacimy x bajtalarów i oddajemy x/2 kg ryby, czyli ryb przybywa x/2.
       Na końcu mamy M + S/2 kg, gdzie S = suma wydanych bajtalarów. Maksymalizujemy S.
    2. Jeśli dotąd wydaliśmy S, to mamy N - S bajtalarów i M + S/2 kg ryby, więc w kolejnej
       transakcji x <= N - S oraz x <= 2M + S. Zawsze opłaca się kupić maksymalnie
       (większe S tylko luzuje kolejne ograniczenia), czyli S := min(N, 2M + 2S).
    3. Dopóki nie brakuje pieniędzy, S co najmniej się podwaja, więc po <= 62 transakcjach
       S = N i dalsze nic nie zmieniają - ogromne K nie jest problemem.
    4. Wynik (2M + S) / 2 wypisujemy jako część całkowitą i ".0" albo ".5" (bez double!).
       Wartości do 3 * 10^18 - long long.
    Złożoność: O(log N).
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
    ll n, m, k;
    cin >> n >> m >> k;
    ll s = 0; // ile bajtalarów wydano
    for(ll i = 0; i < k && s < n; i++)
        s = min(n, 2 * m + 2 * s); // obs. 2
    ll razy2 = 2 * m + s;          // podwojona liczba kg ryby
    cout << razy2 / 2 << (razy2 % 2 ? ".5" : ".0") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

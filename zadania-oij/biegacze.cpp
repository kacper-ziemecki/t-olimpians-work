// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Biegacze (bie) - XVII OIJ, I etap

    Obserwacje:
    1. Bajtek jest w punkcie startu dokładnie w chwilach podzielnych przez A, a Bajtosia
       w chwilach podzielnych przez B. Czas treningu t musi więc być wspólną wielokrotnością A i B.
    2. Wspólne wielokrotności A i B to dokładnie wielokrotności NWW(A, B) = A / NWD(A, B) * B.
    3. Dodatnich wielokrotności liczby L nie większych niż C jest C / L (dzielenie całkowite).
    4. NWW może wynieść nawet 4 * 10^18 - to wciąż mieści się w long long, jeśli najpierw
       dzielimy przez NWD, a dopiero potem mnożymy.
    Złożoność: O(log(min(A, B))).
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
    ll a, b, c;
    cin >> a >> b >> c;
    ll nww = a / __gcd(a, b) * b; // <= 4 * 10^18, mieści się w long long (obs. 4)
    cout << c / nww << endl;      // liczba wielokrotności NWW w przedziale [1, C] (obs. 3)
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

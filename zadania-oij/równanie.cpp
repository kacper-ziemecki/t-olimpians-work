// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Równanie (rwn) - XX OIJ, I etap

    Obserwacje:
    1. Nie trzeba rozwiązywać równania - wystarczy podstawić podane X i Y
       i sprawdzić, czy A * X + B * Y jest równe C.
    2. |A * X|, |B * Y| <= 10^4 * 10^4 = 10^8, więc lewa strona ma moduł co najwyżej 2 * 10^8
       i mieści się w int. Dla bezpieczeństwa liczymy w long long.
    3. Ujemne liczby i zera (podzadania A = 0, Y = 0) nie wymagają osobnej obsługi -
       zwykłe mnożenie i dodawanie działa dla nich tak samo.
    Złożoność: O(1).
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
    long long a, b, c, x, y;
    cin >> a >> b >> c >> x >> y;
    // podstawiamy zgadnięte X, Y do lewej strony i porównujemy wynik z C
    cout << (a * x + b * y == c ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

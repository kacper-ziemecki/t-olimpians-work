// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Prostokątne wycinanie (pro) - VII OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Prostokąt to wybór przedziału wierszy i przedziału kolumn, a pole to iloczyn ich długości,
       więc suma pól = (suma długości przedziałów w [1, N]) * (to samo dla M).
    2. Suma długości wszystkich przedziałów w [1, N] = suma k * (N - k + 1) = C(N + 2, 3).
    3. Wynik do ~2.8 * 10^16 - long long.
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
    long long n, m;
    cin >> n >> m;
    auto c3 = [](long long x){ return (x + 2) * (x + 1) * x / 6; }; // C(x + 2, 3)
    cout << c3(n) * c3(m) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

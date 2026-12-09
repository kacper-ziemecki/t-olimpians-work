// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Sanie św. Mikołaja (sanie) - IX OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Renifery ciągną sanie z prezentami (M), a zaczep ciągnie sanie Mikołaja (m) - tak wynika
       z przykładów. Oba sanie mają to samo przyspieszenie a i ten sam współczynnik tarcia f.
    2. Sanie Mikołaja: N - f m g = m a, cały zestaw: F - f (m + M) g = (m + M) a.
    3. Dzieląc: F / (m + M) = a + f g = N / m, więc F = N (m + M) / m, m = 1139, M = 3237.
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
    double N;
    cin >> N;
    const double m = 1139, M = 3237;
    cout << fixed << setprecision(3) << N * (m + M) / m << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

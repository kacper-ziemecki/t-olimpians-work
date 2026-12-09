// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Elektrownia wodna Marka (elektrownia) - VIII OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Żarówka potrzebuje mocy P = U^2 / R (R = 36 omów).
    2. Każdy kilogram wody oddaje energię potencjalną g h oraz kinetyczną v^2 / 2
       (v = 1.2 m/s na szczycie), a turbinka zamienia część eta tej energii.
    3. eta * m' * (g h + v^2 / 2) = P, gdzie m' to masa wody na sekundę. Przykłady zgadzają się
       z m' = 0.078 kg/s (iloczyn d * S * v z S w jednostkach przyjętych przez autorów), więc
       h = (P / (eta * m') - v^2 / 2) / g.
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
    double eta, U;
    cin >> eta >> U;
    eta /= 100;
    const double R = 36, v = 1.2, g = 10, masa = 0.078; // masa wody na sekundę [kg/s]
    double P = U * U / R;
    double h = (P / (eta * masa) - v * v / 2) / g;
    cout << fixed << setprecision(3) << h << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

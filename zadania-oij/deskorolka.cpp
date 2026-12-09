// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Deskorolka (deskorolka) - IX OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Piłka leci rzutem poziomym: czas lotu t = sqrt(2h / g), więc jej prędkość v = d / t.
    2. Zasada zachowania pędu: chłopiec z deskorolką odjeżdża z prędkością V = m v / M.
    3. Praca chłopca to suma energii kinetycznych: W = m v^2 / 2 + M V^2 / 2 = m v^2 / 2 * (1 + m / M),
       gdzie m = 2 kg, M = 44.5 kg.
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
    double d, h;
    cin >> d >> h;
    const double m = 2, M = 44.5, g = 10;
    double v = d / sqrt(2 * h / g);                  // prędkość piłki
    double W = m * v * v / 2 * (1 + m / M);          // energia piłki + odrzut chłopca
    cout << fixed << setprecision(3) << W << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

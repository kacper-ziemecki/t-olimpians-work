// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zmienna siła (zmienna) - VIII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Ciało ruszy dopiero, gdy At > 15 N, czyli od chwili t0 = 15 / A. Jeśli siła przestaje
       działać wcześniej (t <= t0), ciało stoi - wynik 0.
    2. Dla czasu z [t0, t] przyspieszenie to (At - 15) / m = A(t' - t0) / m, więc prędkość
       w chwili t: v = A (t - t0)^2 / (2m).
    3. Potem hamuje samo tarcie: opóźnienie 15 / m, czas hamowania v * m / 15.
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
    double A, t;
    cin >> A >> t;
    const double m = 2, T = 15;
    double t0 = T / A, wynik = 0;
    if(t > t0){
        double v = A * (t - t0) * (t - t0) / (2 * m);
        wynik = v * m / T;
    }
    cout << fixed << setprecision(3) << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

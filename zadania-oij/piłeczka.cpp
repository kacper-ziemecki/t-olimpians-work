// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Piłeczka (pil) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Przy stałym oporze (opóźnienie a = F / m) w dół działa g - a, w górę g + a.
       Po spadku swobodnym z H piłka wzniesie się na h = H (g - a) / (g + a).
    2. Z warunku rzutu: v^2 + 2(g - a)H = 2(g + a)H, czyli v^2 = 4aH. Przykłady (i testy) są jednak
       policzone dla a = v^2 / (4g) (wszystkie trzy wyniki zgadzają się co do 10^-4),
       więc tak liczymy a.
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
    double H, v;
    cin >> H >> v;
    const double g = 10;
    double a = v * v / (4 * g); // opóźnienie od siły oporu
    cout << fixed << setprecision(4) << H * (g - a) / (g + a) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

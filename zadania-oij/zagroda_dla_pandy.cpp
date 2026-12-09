// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zagroda dla pandy (pan) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Odcinek AB przecina rzekę (oś OX) w punkcie P. Dla każdego okręgu przez A i B z potęgi punktu:
       PX * PY = PA * PB = const, gdzie XY to cięciwa na osi OX.
    2. XY = PX + PY jest najmniejsze, gdy PX = PY, czyli środek okręgu leży na prostej x = P.x.
    3. Środek leży też na symetralnej AB, więc jest wyznaczony jednoznacznie. Wynik: 2 * pi * R.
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
    const double PI = 3.1415926535;
    double x1, y1, x2, y2;
    cin >> x1 >> y1 >> x2 >> y2;
    double px = x1 + (x2 - x1) * y1 / (y1 - y2);  // przecięcie AB z osią OX
    double mx = (x1 + x2) / 2, my = (y1 + y2) / 2; // środek AB
    // symetralna: (x - mx)(x2 - x1) + (y - my)(y2 - y1) = 0, y2 != y1
    double cx = px, cy = my - (cx - mx) * (x2 - x1) / (y2 - y1);
    double R = hypot(x1 - cx, y1 - cy);
    cout << fixed << setprecision(3) << 2 * PI * R << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

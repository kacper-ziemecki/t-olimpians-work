// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Pudełka na pizzę (piz) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Trapez to duży trójkąt (przyprostokątne x1, y1) bez podobnego małego trójkąta (x2, y2) przy kącie
       prostym - obie przeciwprostokątne są równoległe (dla x1=6, y1=8, x2=3, y2=4 wynik to 1.2).
    2. Odległości przeciwprostokątnych od wierzchołka kąta prostego: D = x y / sqrt(x^2 + y^2).
       Koło mieści się między nimi, gdy r <= (D1 - D2) / 2.
    3. Ograniczenie od przyprostokątnych: r nie większe niż promień koła wpisanego w duży trójkąt,
       x1 y1 / (x1 + y1 + h1). Trapez jest wypukły, więc wynik to minimum tych dwóch wartości.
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
    double y1, x1, y2, x2;
    cin >> y1 >> x1 >> y2 >> x2;
    double h1 = hypot(x1, y1), h2 = hypot(x2, y2);
    double D1 = x1 * y1 / h1, D2 = x2 * y2 / h2; // odległości przeciwprostokątnych od kąta prostego
    double r = min((D1 - D2) / 2, x1 * y1 / (x1 + y1 + h1));
    cout << fixed << setprecision(3) << r << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

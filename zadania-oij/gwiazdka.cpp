// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Gwiazdka (gwi) - X OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Środki okręgów tworzą n-kąt foremny wpisany w okrąg o promieniu r, a promień małych okręgów to
       rho = r sin(pi / n) (sąsiednie są styczne: 2 rho = bok wielokąta).
    2. Gwiazda = wielokąt bez wycinków kół wewnątrz niego. Pole wielokąta: n/2 * r^2 * sin(2 pi / n).
    3. Kąt wewnętrzny to pi (n-2)/n, więc wycinki mają łącznie pole n * rho^2 * pi (n-2) / (2n) = pi (n-2) rho^2 / 2.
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
    const double PI = acos(-1.0);
    double n, r;
    cin >> n >> r;
    double rho = r * sin(PI / n);
    double pole = n / 2 * r * r * sin(2 * PI / n) - PI * (n - 2) * rho * rho / 2;
    cout << fixed << setprecision(3) << pole << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

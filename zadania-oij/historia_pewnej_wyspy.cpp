// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Historia pewnej wyspy (wyspa) - VIII OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Trójkąt ABC jest równoboczny o boku A. Kolonia Atarii D leży na BC (BD = Y), kolonia
       Bitocji E na CA (AE = X), kolonia Commodorii F na AB, a drogi to czewiany przecinające
       się w stolicy P.
    2. Z twierdzenia van Aubela CP / PF = CE / EA + CD / DB, więc CP / CF = s / (1 + s).
    3. Z twierdzenia Cevy AF / FB = (CD * EA) / (DB * CE), skąd AF, a z twierdzenia cosinusów
       (kąt 60 stopni): CF^2 = A^2 + AF^2 - A * AF.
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
    double a, x, y;
    cin >> a >> x >> y;
    double BD = y, CD = a - y, AE = x, CE = a - x;
    double s = CE / AE + CD / BD;
    double k = (CD * AE) / (BD * CE); // AF / FB
    double AF = a * k / (1 + k);
    double CF = sqrt(a * a + AF * AF - a * AF);
    cout << fixed << setprecision(3) << s / (1 + s) << ' ' << CF << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

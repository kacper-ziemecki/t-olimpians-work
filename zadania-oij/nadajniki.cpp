// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Nadajniki (nad) - XII MOI, zawody indywidualne, etap II

    Obserwacje:
    1. Nadajnik (a, s) w punkcie x z przedziału [a, a + s - 1] daje sygnał (a + s) - x, a poza nim 0.
       Rozważamy punkty 1..m (z przykładu 2 wynika, że punkt 0 się nie liczy).
    2. Sygnał w x = A(x) - C(x) * x, gdzie A(x) to suma (a + s), a C(x) liczba nadajników
       aktywnych w x. Obie wielkości liczymy tablicami różnicowymi.
    3. Szukamy pierwszego maksimum i pierwszego minimum. Sumy do 10^5 * 2 * 10^6 - long long.
    Złożoność: O(n + m).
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
    int n, m;
    cin >> n >> m;
    vector<long long> dA(m + 2, 0), dC(m + 2, 0);
    for(int i = 0; i < n; i++){
        long long a, s;
        cin >> a >> s;
        long long r = min<long long>(m, a + s - 1); // ostatni punkt z dodatnim sygnałem
        dA[a] += a + s; dA[r + 1] -= a + s;
        dC[a] += 1;     dC[r + 1] -= 1;
    }
    long long A = 0, C = 0, mx = LLONG_MIN, mn = LLONG_MAX;
    int pmx = 1, pmn = 1;
    for(int x = 1; x <= m; x++){
        A += dA[x]; C += dC[x];
        long long sig = A - C * x;
        if(sig > mx){ mx = sig; pmx = x; }
        if(sig < mn){ mn = sig; pmn = x; }
    }
    cout << pmx << ' ' << pmn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

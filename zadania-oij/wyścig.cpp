// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wyścig (wys) - V OIG, etap I

    Obserwacje:
    1. Niech P(y) = czas przejazdu od A do punktu y (jedziemy zawsze z maksymalną dozwoloną
       prędkością). Czas przejazdu odcinka [x, x + m] to T(x) = P(x + m) - P(x).
    2. P jest kawałkami liniowa (załamania w punktach s_i), więc T też jest kawałkami liniowa
       z załamaniami tam, gdzie x = s_i lub x + m = s_j. Minimum leży w jednym z tych punktów
       albo na końcach dziedziny x = 0, x = d - m.
    3. P(y) liczymy z sum prefiksowych czasów między znakami i wyszukiwania binarnego.
    Złożoność: O(n log n).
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

typedef long double ld;
int n;
long long m, d;
vector<long long> s, v;
vector<ld> pre; // pre[i] - czas dojazdu do znaku i

ld P(long long y){ // czas dojazdu z A do punktu y
    int k = upper_bound(s.begin(), s.end(), y) - s.begin() - 1;
    return pre[k] + (ld)(y - s[k]) / v[k];
}

void solve(){
    cin >> n >> m >> d;
    s.resize(n); v.resize(n); pre.assign(n, 0);
    for(int i = 0; i < n; i++) cin >> s[i] >> v[i];
    for(int i = 1; i < n; i++) pre[i] = pre[i - 1] + (ld)(s[i] - s[i - 1]) / v[i - 1];
    ld best = P(m) - P(0);
    auto sprawdz = [&](long long x){ if(x >= 0 && x + m <= d) best = min(best, P(x + m) - P(x)); };
    sprawdz(d - m);
    for(int i = 0; i < n; i++){ sprawdz(s[i]); sprawdz(s[i] - m); }
    cout << fixed << setprecision(3) << (double)best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

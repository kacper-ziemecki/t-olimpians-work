// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Warsztaty (war) - IV OIG, etap II

    Obserwacje:
    1. Niech f[c] = kolor na zachodzie samochodu, który wjeżdża do kolejnych warsztatów
       w kolorze c. Liczymy f od końca trasy: na początku f = identyczność.
    2. Warsztat (a, b) zmienia tylko kolor a: samochód koloru a wyjeżdża w kolorze b
       i dalej zachowuje się jak samochód koloru b, więc f[a] = f[b] (pozostałe bez zmian).
    3. Wynik dla samochodu to f[k_i].
    Złożoność: O(n + m + k).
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
    int n, m, k;
    cin >> n >> m >> k;
    vector<int> kol(n), a(m), b(m), f(k + 1);
    for(auto &x : kol) cin >> x;
    for(int j = 0; j < m; j++) cin >> a[j] >> b[j];
    iota(f.begin(), f.end(), 0);
    for(int j = m - 1; j >= 0; j--) f[a[j]] = f[b[j]];
    string out;
    out.reserve(8 * n);
    for(int i = 0; i < n; i++){
        out += to_string(f[kol[i]]);
        out += (i + 1 < n ? ' ' : '\n');
    }
    cout << out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

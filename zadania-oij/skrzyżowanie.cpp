// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Skrzyżowanie (skr) - XI OIG, zawody indywidualne, etap III

    Obserwacje:
    1. Auto poziome z pasa r, ruszające w chwili b, jest nad kolumną c w chwili b + c (+ stała),
       a auto pionowe z pasa c, ruszające w chwili b', jest w wierszu r w chwili b' + r (+ ta sama stała).
    2. Zderzą się na polu (r, c) wtedy i tylko wtedy, gdy b + c = b' + r, czyli b - r = b' - c.
       Pole (r, c) zawsze leży na skrzyżowaniu.
    3. Zbieramy klucze b - r wszystkich aut poziomych; auto pionowe przejedzie bezpiecznie,
       gdy jego klucz b' - c nie występuje w tym zbiorze.
    Złożoność: O(p + t + zakres kluczy).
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
    const int OFF = 200005; // klucze z przedziału [1 - 200000, 10^6]
    int n, m, p, t;
    cin >> n >> m >> p >> t;
    vector<bool> zajete(1000000 + OFF + 5, false);
    for(int i = 0; i < p; i++){
        int a, b;
        cin >> a >> b;
        zajete[b - a + OFF] = true;
    }
    int wynik = 0;
    for(int i = 0; i < t; i++){
        int a, b;
        cin >> a >> b;
        if(!zajete[b - a + OFF]) wynik++;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

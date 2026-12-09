// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Przyciski (prz) - VI OIG, etap II

    Obserwacje:
    1. Przycisk n+1 ustawia wszystkie liczniki na bieżące maksimum - nie przepisujemy ich,
       tylko zapamiętujemy "podłogę" baza = maksimum w chwili ostatniego resetu (leniwie).
    2. Przy wciśnięciu przycisku i licznik ma wartość max(v[i], baza) + 1; aktualizujemy
       przy tym globalne maksimum mx.
    3. Na końcu każdy licznik to max(v[i], baza).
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
    vector<int> v(n + 1, 0);
    int baza = 0, mx = 0; // baza - wartość po ostatnim resecie, mx - bieżące maksimum
    for(int k = 0; k < m; k++){
        int a;
        cin >> a;
        if(a == n + 1) baza = mx; // leniwy reset wszystkich liczników
        else{
            v[a] = max(v[a], baza) + 1;
            mx = max(mx, v[a]);
        }
    }
    for(int i = 1; i <= n; i++) cout << max(v[i], baza) << (i < n ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

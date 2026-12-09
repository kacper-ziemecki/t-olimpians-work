// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Klasy (klasy) - VIII OIG, zawody indywidualne, etap III

    Obserwacje:
    1. Dla ustalonego K najlepiej zacząć jak najwcześniej w danej klasie reszt mod K, więc wynik
       dla K to maksymalna liczba kamyków o tej samej reszcie mod K.
    2. Dla K = 2 dostajemy co najmniej ceil(S / 2), gdzie S - liczba kamyków. Dla kroku K
       nie da się odwiedzić więcej niż ceil(N / K) pól, więc kończymy, gdy ceil(N / K) <= wynik.
    3. Sprawdzamy więc tylko K <= ~2N / S, każde w O(S) (zliczanie reszt pozycji kamyków
       i zerowanie tylko użytych liczników) - razem O(N).
    Złożoność: O(N).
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
    int n;
    string s;
    cin >> n >> s;
    vector<int> poz; // pozycje kamyków (od 0)
    for(int i = 0; i < n; i++) if(s[i] == '#') poz.pb(i);
    int Kmax = max(n, 2);
    vector<int> cnt(Kmax + 1, 0);
    int best = 0;
    for(int K = 2; K <= Kmax && (n + K - 1) / K > best; K++){
        for(int p : poz) best = max(best, ++cnt[p % K]);
        for(int p : poz) cnt[p % K] = 0;
    }
    cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

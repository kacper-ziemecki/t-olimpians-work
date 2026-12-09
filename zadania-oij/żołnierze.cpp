// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Żołnierze (zolnierze) - VIII OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Suma różnic (tył - przód) we wszystkich parach to suma wzrostów tylnego rzędu minus
       suma przedniego - nie zależy od ustawienia. Wystarczy więc sprawdzić, czy da się
       ustawić dobry dwuszereg.
    2. Dobry dwuszereg istnieje wtedy i tylko wtedy, gdy po posortowaniu obu rzędów
       i-ty tylny jest >= i-temu przedniemu (przydział zachłanny, argument wymiany).
    Złożoność: O(N log N).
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
    cin >> n;
    vector<int> p(n), t(n);
    long long roznica = 0;
    for(int i = 0; i < n; i++){
        cin >> p[i] >> t[i];
        roznica += t[i] - p[i];
    }
    sort(p.begin(), p.end());
    sort(t.begin(), t.end());
    for(int i = 0; i < n; i++)
        if(t[i] < p[i]){ cout << "NIE" << endl; return; }
    cout << roznica << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

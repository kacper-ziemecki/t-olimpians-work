// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ogrodzenie (ogrodzenie) - VII OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Na odcinku od P do Q leży gcd(|dx|, |dy|) + 1 punktów kratowych, rozmieszczonych co
       wektor (dx / g, dy / g).
    2. Dla każdego boku wypisujemy jego punkty bez końca Q - koniec zostanie wypisany jako początek
       następnego boku, więc każdy punkt pojawi się dokładnie raz i w kolejności obchodzenia.
    Złożoność: O(N log C + liczba punktów).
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
    vector<long long> x(n), y(n);
    for(int i = 0; i < n; i++) cin >> x[i] >> y[i];
    for(int i = 0; i < n; i++){
        int j = (i + 1) % n;
        long long dx = x[j] - x[i], dy = y[j] - y[i];
        long long g = __gcd(llabs(dx), llabs(dy));
        if(g == 0) continue; // powtórzony wierzchołek
        dx /= g; dy /= g;
        for(long long k = 0; k < g; k++) cout << x[i] + k * dx << ' ' << y[i] + k * dy << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Liczby (lic) - XVII OIJ, III etap (sesja próbna)

    Obserwacje:
    1. Szukamy max |x*y - (x + y)| po parach różnych pozycji.
    2. Dla ustalonego x funkcja y -> x*y - x - y jest liniowa, a moduł funkcji liniowej przyjmuje
       maksimum na końcu przedziału. Optymalne y jest więc najmniejszą albo największą z pozostałych
       liczb; tak samo dla x przy ustalonym y.
    3. Po posortowaniu wystarczy więc sprawdzić pary spośród dwóch najmniejszych i dwóch
       największych liczb (co najwyżej 4 pozycje, 6 par).
    4. |x*y| <= 10^18 i |x + y| <= 2 * 10^9, więc wynik mieści się w long long.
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

typedef long long ll;

void solve(){
    int n;
    cin >> n;
    vector<ll> a(n);
    for(auto &x : a) cin >> x;
    sort(a.begin(), a.end());

    set<int> kand = {0, 1, n - 2, n - 1}; // pozycje dwóch najmniejszych i dwóch największych (obs. 3)
    ll best = 0;
    for(int i : kand)
        for(int j : kand)
            if(i < j) best = max(best, llabs(a[i] * a[j] - (a[i] + a[j])));
    cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

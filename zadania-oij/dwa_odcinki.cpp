// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Dwa odcinki (odc) - XIX OIJ, III etap (zadanie próbne)

    Obserwacje:
    1. Sortujemy punkty. Jeśli odcinki się nie nakładają, to lewy pokrywa prefiks a[0..i],
       a prawy sufiks a[i+1..N-1]. Koszt: max(1, a[i] - a[0]) + max(1, a[N-1] - a[i+1])
       (odcinek musi mieć długość >= 1, nawet gdy pokrywa jeden punkt).
    2. Nakładające się odcinki mają łącznie >= a[N-1] - a[0], a podział w dowolnej przerwie
       (przerwa >= 1, bo współrzędne są różne) nie jest gorszy. Wyjątek: N = 1 - wtedy wynik 2
       (jeden odcinek na punkt, drugi gdziekolwiek).
    3. Sprawdzamy wszystkie podziały. Długości do 2 * 10^9 - long long.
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
    ll best = max(1LL, a[n - 1] - a[0]) + 1; // jeden odcinek na wszystko, drugi długości 1
    for(int i = 0; i + 1 < n; i++) // obs. 1
        best = min(best, max(1LL, a[i] - a[0]) + max(1LL, a[n - 1] - a[i + 1]));
    cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

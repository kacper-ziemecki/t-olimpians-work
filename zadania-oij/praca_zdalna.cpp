// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Praca zdalna (pra) - XVI OIJ, II etap

    Obserwacje:
    1. Pracownik i płaci za spotkanie o godzinie T odległość T od przedziału [A_i, B_i]:
       A_i - T gdy T < A_i, T - B_i gdy T > B_i, 0 w środku.
    2. Ta odległość to (|T - A_i| + |T - B_i| - (B_i - A_i)) / 2, więc łączny koszt to
       (suma |T - x| po wszystkich 2N końcach przedziałów - stała) / 2.
    3. Suma |T - x| jest najmniejsza dla mediany - wystarczy wziąć N-ty najmniejszy
       spośród 2N końców (jest całkowity).
    4. Koszt może sięgać 10^5 * 10^9, więc liczymy go w long long.
    Złożoność: O(N) (nth_element).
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
    vector<ll> a(n), b(n), ends;
    for(int i = 0; i < n; i++){
        cin >> a[i] >> b[i];
        ends.pb(a[i]), ends.pb(b[i]);
    }
    nth_element(ends.begin(), ends.begin() + n - 1, ends.end());
    ll t = ends[n - 1], k = 0; // mediana końców (obs. 3)
    for(int i = 0; i < n; i++){
        if(t < a[i]) k += a[i] - t;      // wcześniejsze przyjście
        else if(t > b[i]) k += t - b[i]; // zostanie po godzinach
    }
    cout << t << ' ' << k << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

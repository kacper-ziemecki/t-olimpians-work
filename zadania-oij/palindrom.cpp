// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Palindrom (pal) - XI OIG, zawody indywidualne, etap III

    Obserwacje:
    1. Palindrom parzystej długości 2k to k par pozycji (i, j), i < j, a[i] = a[j], ułożonych
       jedna w drugiej: i1 < i2 < ... < ik < jk < ... < j1.
    2. Każda liczba występuje <= 10 razy, więc par równych elementów jest <= 45 * n / 10 = 4.5 n.
    3. Ustawiamy pary według rosnącego i (przy równym i - rosnąco po j) i szukamy najdłuższego
       ściśle malejącego podciągu po j (LIS na -j). Wynik = 2 * długość.
    Złożoność: O(P log P), P <= 4.5 n.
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
    vector<int> a(n);
    vector<vector<int>> pos(n + 1);
    for(int i = 0; i < n; i++){
        cin >> a[i];
        pos[a[i]].pb(i);
    }
    vector<int> d; // d[len-1] = najmniejsze możliwe -j na końcu ciągu długości len
    for(int i = 0; i < n; i++){
        // pary (i, j) z j > i, w kolejności rosnącego j
        for(int j : pos[a[i]]){
            if(j <= i) continue;
            int v = -j;
            auto it = lower_bound(d.begin(), d.end(), v);
            if(it == d.end()) d.pb(v); else *it = v;
        }
    }
    cout << 2 * (int)d.size() << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

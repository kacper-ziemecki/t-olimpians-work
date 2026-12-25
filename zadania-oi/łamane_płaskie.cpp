// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dwa punkty moga lezec na jednej lamanej, gdy |dy| <= |dx|.
// 2. Po obrocie u = x + y, v = x - y znaczy to, ze jeden punkt ma obie wspolrzedne nie mniejsze od drugiego.
// 3. Szukamy najmniejszej liczby lancuchow. Z twierdzenia Dilwortha to rozmiar najwiekszego zbioru punktow parami nieporownywalnych.
// 4. Po posortowaniu po u (a przy remisie po v) to najdluzszy podciag scisle malejacy v, czyli O(n log n).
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
    vector<pair<int,int>> p(n);
    for(auto &q : p){
        int x, y;
        cin >> x >> y;
        q = {x + y, x - y};
    }
    sort(p.begin(), p.end());
    vector<int> t; // t[i] = najmniejsze -v na koncu scisle rosnacego podciagu dlugosci i + 1
    for(auto &q : p){
        int x = -q.second;
        auto it = lower_bound(t.begin(), t.end(), x);
        if(it == t.end()) t.pb(x);
        else *it = x;
    }
    cout << t.size() << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

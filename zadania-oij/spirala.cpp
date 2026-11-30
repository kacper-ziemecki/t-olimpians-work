// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Spirala (spi) - XIX OIJ, III etap

    Obserwacje:
    1. Spirala zawsze skręca w prawo. Odcinki i oraz i-2 są równoległe i rozdzielone odcinkiem
       i-1, a sąsiednie odcinki stykają się tylko końcami - one się nie psują.
    2. Dopóki spirala się "rozkręca" (x_i > x_{i-2}), każdy nowy odcinek leży na zewnątrz
       wszystkiego, co narysowano. Gdy zacznie się "zwijać", wchodzi do środka i kolejne odcinki
       są zamknięte w coraz mniejszym prostokącie - odcinek i może trafić tylko w odcinki
       i-3, i-4 lub i-5 (wcześniejsze leżą dalej na zewnątrz).
    3. Trzy przypadki (dotknięcie też jest złe, stąd nierówności nieostre):
       a) i trafia w i-3:  x_i >= x_{i-2} oraz x_{i-1} <= x_{i-3};
       b) i trafia w i-4 (leżą na jednej prostej):  x_{i-1} = x_{i-3} oraz x_i + x_{i-4} >= x_{i-2};
       c) i trafia w i-5:  x_{i-2} >= x_{i-4}, x_i + x_{i-4} >= x_{i-2},
          x_{i-1} <= x_{i-3} oraz x_{i-1} + x_{i-5} >= x_{i-3}.
       Poprawność sprawdzona brutem (przecinanie każdej pary odcinków).
    Złożoność: O(N) na spiralę.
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
    vector<ll> x(n);
    for(auto &v : x) cin >> v;
    bool zla = false;
    for(int i = 3; i < n; i++){ // obs. 3
        if(x[i] >= x[i - 2] && x[i - 1] <= x[i - 3]) zla = true;
        if(i >= 4 && x[i - 1] == x[i - 3] && x[i] + x[i - 4] >= x[i - 2]) zla = true;
        if(i >= 5 && x[i - 2] >= x[i - 4] && x[i] + x[i - 4] >= x[i - 2]
                  && x[i - 1] <= x[i - 3] && x[i - 1] + x[i - 5] >= x[i - 3]) zla = true;
    }
    cout << (zla ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    int q;
    cin >> q;
    while(q--) solve();
}

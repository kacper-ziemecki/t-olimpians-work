// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kalendarze (kal) - III OIG, etap II

    Obserwacje:
    1. Datę zamieniamy na numer dnia w roku: suma długości wcześniejszych miesięcy + dzień
       (sumy prefiksowe).
    2. Numer dnia przekładamy na drugi kalendarz: miesiąc to pierwszy, którego suma
       prefiksowa jest >= numerowi dnia (wyszukiwanie binarne), dzień to różnica.
    Złożoność: O(n + m + z log(n + m)).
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
    vector<long long> PA(n + 1, 0), PB(m + 1, 0);
    for(int i = 1; i <= n; i++){ int x; cin >> x; PA[i] = PA[i - 1] + x; }
    for(int i = 1; i <= m; i++){ int x; cin >> x; PB[i] = PB[i - 1] + x; }
    int z;
    cin >> z;
    while(z--){
        long long d;
        int mies;
        char c;
        cin >> d >> mies >> c;
        vector<long long> &Z = (c == 'A' ? PA : PB), &D = (c == 'A' ? PB : PA);
        long long dzien = Z[mies - 1] + d;                                // numer dnia w roku
        int m2 = lower_bound(D.begin(), D.end(), dzien) - D.begin();       // pierwszy miesiąc z sumą >= dzien
        cout << dzien - D[m2 - 1] << ' ' << m2 << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

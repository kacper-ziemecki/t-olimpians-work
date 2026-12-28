// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kanion (kan) - XXI OIJ, I etap

    Obserwacje:
    1. Wiersze wypisujemy od góry. Wiersz i (licząc od 0) leży na wysokości n - i od dna.
    2. W kolumnie j jest tam kamień dokładnie wtedy, gdy h[j] >= n - i.
    Złożoność: O(n * m).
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
    vector<int> h(m);
    for(int &x : h) cin >> x;

    for(int i = 0; i < n; i++){
        string wiersz(m, '.');
        for(int j = 0; j < m; j++)
            if(h[j] >= n - i) wiersz[j] = '#';
        cout << wiersz << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

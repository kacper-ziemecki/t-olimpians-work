// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Pionki (pio) - XV OIJ, III etap

    Obserwacje:
    1. Ustalmy pole docelowe (r, c). Pionek na tym polu nie potrzebuje ruchu, pionek w wierszu r
       lub kolumnie c potrzebuje jednego ruchu, a każdy inny - dokładnie dwóch (i tyle wystarcza).
    2. Zatem koszt(r, c) = 2K - R[r] - C[c], gdzie K - liczba pionków, R[r] / C[c] - liczba
       pionków w wierszu r / kolumnie c (pionek na (r, c) jest odjęty dwa razy - poprawnie).
    3. Wiersz i kolumnę wybieramy niezależnie: wynik = 2K - max R - max C.
    Złożoność: O(N * M).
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
    vector<int> R(n, 0), C(m, 0);
    long long k = 0;
    for(int i = 0; i < n; i++){
        string row;
        cin >> row;
        for(int j = 0; j < m; j++)
            if(row[j] == '#'){ R[i]++; C[j]++; k++; }
    }
    cout << 2 * k - *max_element(R.begin(), R.end()) - *max_element(C.begin(), C.end()) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

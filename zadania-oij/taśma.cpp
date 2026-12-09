// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Taśma (tas) - III OIG, etap III

    Obserwacje:
    1. W optymalnej parze (i, j) można przyjąć, że jednym z końców jest pierwszy albo
       ostatni wyraz: jeśli a_0 != a_j, to para (0, j) jest nie gorsza; jeśli
       a_{n-1} != a_i - para (i, n-1); w pozostałym przypadku a_0 = a_j != a_i = a_{n-1},
       więc para (0, n-1) jest różna i najdłuższa możliwa.
    2. Wystarczy więc ostatni wyraz różny od a_0 i pierwszy wyraz różny od a_{n-1}.
       Gdy takich nie ma, wszystkie liczby są równe - BRAK.
    Złożoność: O(n) na przypadek.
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
    int t;
    cin >> t;
    while(t--){
        int n;
        cin >> n;
        vector<int> a(n);
        for(auto &x : a) cin >> x;
        int j = n - 1, i = 0;
        while(j >= 0 && a[j] == a[0]) j--;     // ostatni różny od pierwszego
        while(i < n && a[i] == a[n - 1]) i++;  // pierwszy różny od ostatniego
        if(j < 0) cout << "BRAK" << endl;
        else cout << max(j, n - 1 - i) << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

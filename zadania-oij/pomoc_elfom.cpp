// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Pomoc elfom (parzyste) - IX OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Dla każdej liczby sprawdzamy parzystość: P dla parzystej, N dla nieparzystej.
    2. Litery wypisujemy w jednym wierszu bez odstępów.
    Złożoność: O(N).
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
    string wynik;
    for(int i = 0; i < n; i++){
        int x;
        cin >> x;
        wynik += (x % 2 == 0 ? 'P' : 'N');
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

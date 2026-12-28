// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Paliwo (pal) - XXI OIJ, I etap

    Obserwacje:
    1. Symulujemy podróż odcinek po odcinku i pamiętamy, ile paliwa jest w baku.
    2. Jeśli odcinek zużywa więcej, niż mamy, odpowiedzią jest NIE i numer tego odcinka.
       Pusty bak na końcu odcinka jest w porządku.
    3. Po ostatnim odcinku nie ma stacji, więc nie wolno już zatankować.
    Złożoność: O(n).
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
    int n, l, w;
    cin >> n >> l >> w;
    int bak = l;
    for(int i = 1; i <= n; i++){
        int a;
        cin >> a;
        if(a > bak){
            cout << "NIE" << endl << i << endl;
            return;
        }
        bak -= a;
        if(bak <= w && i < n) bak = l;
    }
    cout << "TAK" << endl << bak << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

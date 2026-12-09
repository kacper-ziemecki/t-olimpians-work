// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Hurtownia (hur) - II OIG, etap I

    Obserwacje:
    1. Wystarczy zliczać sumy dla każdej z 26 liter: "+" dodaje, "-" odejmuje.
    2. Wypisujemy tylko litery, które pojawiły się na wejściu (nawet gdy wynik to 0),
       w kolejności alfabetycznej. Suma może sięgać 2 * 10^9, więc long long.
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
    int n;
    cin >> n;
    vector<long long> ile(26, 0);
    vector<char> byl(26, 0);
    for(int i = 0; i < n; i++){
        char c, z;
        long long v;
        cin >> c >> z >> v;
        byl[c - 'A'] = 1;
        ile[c - 'A'] += (z == '+' ? v : -v);
    }
    for(int c = 0; c < 26; c++)
        if(byl[c]) cout << char('A' + c) << ' ' << ile[c] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

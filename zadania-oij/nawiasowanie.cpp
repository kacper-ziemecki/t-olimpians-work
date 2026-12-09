// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Nawiasowanie (naw) - XII OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Idziemy od lewej, licząc saldo (liczba otwartych nawiasów). Gdy ')' sprowadziłby saldo
       poniżej zera, ten nawias nie ma pary - musimy dopisać przed nim '('.
    2. Na końcu każdy z pozostałych otwartych nawiasów potrzebuje dopisanego ')'.
    3. Obie liczby są konieczne (każdy niesparowany nawias wymaga dopisania pary), więc suma jest minimalna.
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
    string s;
    cin >> n >> s;
    int saldo = 0, otw = 0;
    for(char c : s){
        if(c == '(') saldo++;
        else if(saldo > 0) saldo--;
        else otw++; // dopisujemy '(' przed tym nawiasem
    }
    cout << otw << ' ' << saldo << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

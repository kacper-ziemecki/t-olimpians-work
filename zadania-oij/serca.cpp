// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Serca (ser) - XIV OIJ, I etap

    Obserwacje:
    1. Serduszko to stały rysunek 9 wierszy - zapisujemy go raz (z dokładnymi spacjami na początku
       wierszy) i wypisujemy N razy.
    2. Wyjście ma do 900 000 wierszy, więc składamy jeden napis i wypisujemy go naraz.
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

const string SERCE =
    " @@@   @@@\n"
    "@   @ @   @\n"
    "@    @    @\n"
    "@         @\n"
    " @       @\n"
    "  @     @\n"
    "   @   @\n"
    "    @ @\n"
    "     @\n";

void solve(){
    int n;
    cin >> n;
    string out;
    out.reserve(SERCE.size() * n);
    for(int i = 0; i < n; i++) out += SERCE;
    cout << out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

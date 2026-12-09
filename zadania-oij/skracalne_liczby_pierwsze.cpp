// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Skracalne liczby pierwsze (skr) - V OIG, etap I

    Obserwacje:
    1. Prefiks skracalnej liczby pierwszej też jest skracalną liczbą pierwszą, więc wszystkie takie
       liczby powstają z 2, 3, 5, 7 przez dopisywanie cyfr, dopóki wynik jest pierwszy (DFS).
    2. Takich liczb jest tylko 83 (największa to 73939133), więc generujemy wszystkie
       (test pierwszości przez dzielenie do pierwiastka) i liczymy te z przedziału [a, b].
    Złożoność: O(83 * 10 * sqrt(10^9)) - stała.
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

vector<long long> lista;

bool pierwsza(long long x){
    if(x < 2) return false;
    for(long long d = 2; d * d <= x; d++) if(x % d == 0) return false;
    return true;
}

void dfs(long long x){
    lista.pb(x);
    for(int c = 0; c <= 9; c++)
        if(pierwsza(x * 10 + c)) dfs(x * 10 + c);
}

void solve(){
    for(int c : {2, 3, 5, 7}) dfs(c);
    long long a, b;
    cin >> a >> b;
    int wynik = 0;
    for(long long x : lista) if(a <= x && x <= b) wynik++;
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

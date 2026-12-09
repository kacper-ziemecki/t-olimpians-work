// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Szachy (pla) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Kolor pola zależy od parzystości sumy numeru kolumny (a = 1, ..., h = 8) i numeru wiersza.
    2. Pole a1 (suma 2) jest czarne, więc suma parzysta -> C, nieparzysta -> B.
    Złożoność: O(1).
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
    char x;
    int N;
    cin >> x >> N;
    int kol = x - 'a' + 1;
    cout << ((kol + N) % 2 == 0 ? 'C' : 'B') << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

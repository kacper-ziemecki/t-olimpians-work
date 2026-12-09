// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Olimpiada (olimpiada) - IX OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Każdy z N zawodników startuje w co najmniej jednych zawodach, więc z zasady włączeń i wyłączeń
       liczba startujących w obu to D + I - N.
    2. Gdyby D + I < N, część osób nie startowałaby wcale - wtedy wynik to 0.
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
    int N, D, I;
    cin >> N >> D >> I;
    cout << max(0, D + I - N) << endl; // zasada włączeń i wyłączeń
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

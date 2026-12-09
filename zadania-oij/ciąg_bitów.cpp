// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ciąg bitów (dwa) - XIII MOI, zawody indywidualne (próbne), etap II

    Obserwacje:
    1. Wystarczy przejść po ciągu i porównać każdą cyfrę z poprzednią - każda zgodność to
       jedna para takich samych sąsiadów.
    2. Cyfry wczytujemy po jednym znaku (cin >> c pomija odstępy), więc działa to zarówno
       dla „10110”, jak i dla cyfr rozdzielonych spacjami.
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
    int pary = 0;
    char poprzednia = ' ';
    for(int i = 0; i < n; i++){
        char c;
        cin >> c;
        if(i > 0 && c == poprzednia) pary++;
        poprzednia = c;
    }
    cout << pary << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

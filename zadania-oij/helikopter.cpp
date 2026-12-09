// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Helikopter (helikopter) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Lądowisko to kwadrat D x D: każdy wiersz ma H na brzegach i spacje w środku.
    2. Środkowy wiersz (D nieparzyste, indeks D / 2) składa się z samych H.
    Złożoność: O(D^2).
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
    int d;
    cin >> d;
    for(int i = 0; i < d; i++){
        if(i == d / 2) cout << string(d, 'H') << endl;
        else cout << 'H' << string(d - 2, ' ') << 'H' << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

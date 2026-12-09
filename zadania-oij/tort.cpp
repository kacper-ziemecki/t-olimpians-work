// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Tort (tort) - VII OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Składnik trzeba dokupić dokładnie wtedy, gdy potrzeba go więcej, niż jest w domu (T_i > D_i).
    2. Wystarczy policzyć takie indeksy.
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
    vector<int> t(n);
    for(auto &x : t) cin >> x;
    int wynik = 0;
    for(int i = 0; i < n; i++){
        int d;
        cin >> d;
        if(t[i] > d) wynik++;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

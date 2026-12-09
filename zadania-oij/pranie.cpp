// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Pranie (pranie) - X OIG, zawody indywidualne, etap III

    Obserwacje:
    1. Para (i, j) jest dobra, gdy wszystkie pale pomiędzy są ściśle niższe niż min(x_i, x_j).
    2. Stos ściśle malejących wysokości: dla nowego pala j zdejmujemy wszystkie niższe (każdy daje parę z j).
       Jeśli na szczycie jest pal tej samej wysokości, daje on parę z j i j go zastępuje; dalsze wyższe pale
       są wtedy zasłonięte. Wpp. pierwszy wyższy pal na stosie daje jeszcze jedną parę.
    3. Każdy pal wchodzi i wychodzi ze stosu raz.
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
    vector<int> st;
    long long wynik = 0;
    for(int i = 0; i < n; i++){
        int x;
        cin >> x;
        while(!st.empty() && st.back() < x){ st.pop_back(); wynik++; }
        if(!st.empty() && st.back() == x){ wynik++; st.pop_back(); } // równy pal zastępujemy
        else if(!st.empty()) wynik++;                              // pierwszy wyższy pal
        st.pb(x);
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

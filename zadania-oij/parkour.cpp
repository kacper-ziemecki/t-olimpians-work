// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Parkour (par) - XII MOI, zawody indywidualne, etap III

    Obserwacje:
    1. Wysokość h osiągamy, gdy w [A, B] istnieją budynki o wysokościach 1, 2, ..., h na rosnących
       pozycjach. Zachłannie zawsze opłaca się skakać na najbliższy budynek o wysokości o 1 większej.
    2. nxt[i] - pierwszy budynek za i o wysokości h[i] + 1. Sprint zaczyna się na pierwszym budynku
       o wysokości 1 na pozycji >= A, a dalej idzie po nxt. Wynik = liczba wierzchołków tej ścieżki <= B.
    3. Skoki po nxt liczymy potęgami dwójki (binary lifting). Brak budynku 1 w [A, B] daje wynik 0.
    Złożoność: O((n + m) log n).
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

const int LOG = 18;

void solve(){
    int n, m;
    cin >> n >> m;
    vector<int> h(n + 2, 0);
    for(int i = 1; i <= n; i++) cin >> h[i];
    int S = n + 1; // strażnik "brak budynku"
    vector<vector<int>> up(LOG, vector<int>(n + 2, S));
    vector<int> last(200005, S), first1(n + 2, S);
    for(int i = n; i >= 1; i--){
        up[0][i] = last[h[i] + 1];
        last[h[i]] = i;
        first1[i] = (h[i] == 1 ? i : first1[i + 1]);
    }
    for(int k = 1; k < LOG; k++)
        for(int i = 1; i <= n + 1; i++) up[k][i] = up[k - 1][up[k - 1][i]];
    while(m--){
        int A, B;
        cin >> A >> B;
        int cur = first1[A];
        if(cur > B){ cout << 0 << endl; continue; }
        int wys = 1;
        for(int k = LOG - 1; k >= 0; k--)
            if(up[k][cur] <= B){ cur = up[k][cur]; wys += 1 << k; }
        cout << wys << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

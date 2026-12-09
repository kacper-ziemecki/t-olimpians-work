// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zając (zab) - VII OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Kapusty to wierzchołki grafu, krawędź łączy kapusty odległe o co najwyżej S.
    2. Odpowiedź to rozmiar spójnej składowej kapusty nr 1 - BFS, O(N^2) par.
    3. Porównujemy kwadraty odległości na liczbach całkowitych (dx^2 + dy^2 <= 8 * 10^18 mieści
       się w long long).
    Złożoność: O(N^2).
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
    long long S;
    cin >> n >> S;
    vector<long long> x(n), y(n);
    for(int i = 0; i < n; i++) cin >> x[i] >> y[i];
    vector<char> byl(n, 0);
    vector<int> q = {0};
    byl[0] = 1;
    for(size_t h = 0; h < q.size(); h++){
        int v = q[h];
        for(int u = 0; u < n; u++){
            if(byl[u]) continue;
            long long dx = x[u] - x[v], dy = y[u] - y[v];
            if(dx * dx + dy * dy <= S * S){ byl[u] = 1; q.pb(u); }
        }
    }
    cout << q.size() << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

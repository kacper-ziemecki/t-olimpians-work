// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Urzednik jest podejrzany, gdy po uznaniu jednego dowodcy za szpiega nie ma poreczenia zadnego innego dowodcy.
// 2. To znaczy, ze posrednio poreczyl za niego co najwyzej jeden dowodca.
// 3. Puszczamy BFS od kazdego dowodcy i liczymy, ilu dowodcow dochodzi do kazdego urzednika.
// 4. Bitset nieodwiedzonych pracownikow sprawia, ze jeden BFS kosztuje O(n^2 / 32).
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

const int N = 501;
bitset<N> g[N]; // g[i] - za kogo poreczyl i

void solve(){
    int n;
    cin >> n;
    vector<int> m(n + 1), ile(n + 1);
    for(int i = 1; i <= n; i++){
        cin >> m[i];
        for(int j = 0; j < m[i]; j++){
            int p;
            cin >> p;
            g[p][i] = 1;
        }
    }
    for(int s = 1; s <= n; s++){
        if(m[s]) continue; // s nie jest dowodca
        bitset<N> wolne;
        wolne.set();
        wolne[s] = 0;
        vector<int> q = {s};
        for(int i = 0; i < (int)q.size(); i++){
            auto nowe = g[q[i]] & wolne;
            wolne &= ~nowe;
            for(int u = nowe._Find_first(); u < N; u = nowe._Find_next(u)){
                ile[u]++;
                q.pb(u);
            }
        }
    }
    bool brak = true;
    for(int i = 1; i <= n; i++) if(m[i] && ile[i] <= 1){
        cout << i << endl;
        brak = false;
    }
    if(brak) cout << "BRAK" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

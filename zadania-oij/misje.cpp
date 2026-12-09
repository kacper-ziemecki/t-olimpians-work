// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Misje (mis) - XIII MOI, zawody indywidualne, etap I

    Obserwacje:
    1. Przyrosty b są nieujemne, więc wykonanie dostępnej misji nigdy nie szkodzi -
       zachłannie wykonujemy każdą misję, gdy tylko staje się dostępna.
    2. Dla każdej cechy j sortujemy misje po wymaganiu a[i][j] i trzymamy wskaźnik: wszystkie
       misje przed wskaźnikiem mają cechę j spełnioną. ok[i] = liczba spełnionych cech misji i;
       gdy ok[i] == m, misja trafia do kolejki.
    3. Wykonanie misji z kolejki zwiększa umiejętności i przesuwa wskaźniki. Każdy wskaźnik
       przechodzi każdą misję raz. Umiejętności do 10^9 + 10^5 * 10^9 - long long.
    Złożoność: O(n * m * log n).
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
    int n, m;
    cin >> n >> m;
    vector<long long> c(m);
    for(auto &x : c) cin >> x;
    vector<vector<long long>> a(n, vector<long long>(m)), b(n, vector<long long>(m));
    for(int i = 0; i < n; i++){
        for(auto &x : a[i]) cin >> x;
        for(auto &x : b[i]) cin >> x;
    }
    vector<vector<int>> ord(m, vector<int>(n));
    for(int j = 0; j < m; j++){
        iota(ord[j].begin(), ord[j].end(), 0);
        sort(ord[j].begin(), ord[j].end(), [&](int x, int y){ return a[x][j] < a[y][j]; });
    }
    vector<int> ok(n, 0), ptr(m, 0);
    queue<int> q;
    // przesuwa wskaźniki wszystkich cech po aktualizacji umiejętności
    auto przesun = [&](){
        for(int j = 0; j < m; j++)
            while(ptr[j] < n && a[ord[j][ptr[j]]][j] <= c[j]){
                int i = ord[j][ptr[j]++];
                if(++ok[i] == m) q.push(i);
            }
    };
    przesun();
    int wynik = 0;
    while(!q.empty()){
        int i = q.front(); q.pop();
        wynik++;
        for(int j = 0; j < m; j++) c[j] += b[i][j];
        przesun();
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

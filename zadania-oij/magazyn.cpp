// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Magazyn (magazyn) - X OIG, zawody drużynowe, etap II

    Obserwacje:
    1. W każdej kolumnie jest dokładnie jedno wolne pole, więc w kolumnie nie da się iść w pionie.
       Przejście z zachodu na wschód wymaga, by wolne pola wszystkich kolumn były w jednym wierszu r.
    2. Przesunięcie skrzyni na wolne pole przesuwa wolne pole o 1, więc przeniesienie go
       z wiersza p do r kosztuje |p - r|.
    3. Minimalizujemy sumę |p_j - r|: r to mediana pozycji wolnych pól.
    Złożoność: O(n m).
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
    vector<string> g(n);
    for(auto &s : g) cin >> s;
    vector<long long> p(m, 0);
    for(int i = 0; i < n; i++)
        for(int j = 0; j < m; j++)
            if(g[i][j] == '.') p[j] = i;
    sort(p.begin(), p.end());
    long long r = p[m / 2], wynik = 0;
    for(long long x : p) wynik += llabs(x - r);
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

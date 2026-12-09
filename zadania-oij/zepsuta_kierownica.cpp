// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zepsuta kierownica (kie) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Startujemy z (1, 1) na wschód, a cel (n, m) leży na południowy wschód. Przy co najwyżej
       dwóch skrętach jedyny sensowny kształt trasy to: wschód wierszem 1 do kolumny j,
       południe kolumną j do wiersza n, wschód wierszem n do kolumny m (j = 1..m;
       j = m to trasa z jednym skrętem, j = 1 to skręt od razu na starcie).
    2. Dla każdego j liczymy światła: wiersz 1 na [1, j] + kolumna j na [2, n] + wiersz n na [j+1, m]
       (sumy prefiksowe, narożniki liczone raz). Bierzemy minimum.
    Złożoność: O(n * m).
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
    vector<int> wiersz1(m + 1, 0), wierszN(m + 2, 0), kol(m + 1, 0); // kol[j] = suma kolumny j w wierszach 2..n
    for(int i = 1; i <= n; i++)
        for(int j = 1; j <= m; j++){
            int a;
            cin >> a;
            if(i == 1) wiersz1[j] = a;
            else kol[j] += a;
            if(i == n) wierszN[j] = a;
        }
    vector<int> pre1(m + 1, 0), sufN(m + 2, 0);
    for(int j = 1; j <= m; j++) pre1[j] = pre1[j - 1] + wiersz1[j];
    for(int j = m; j >= 1; j--) sufN[j] = sufN[j + 1] + wierszN[j];
    int wynik = INT_MAX;
    for(int j = 1; j <= m; j++)
        wynik = min(wynik, pre1[j] + kol[j] + sufN[j + 1]);
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

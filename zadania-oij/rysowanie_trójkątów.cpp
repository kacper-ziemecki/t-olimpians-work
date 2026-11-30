// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Rysowanie trójkątów (tro) - XVI OIJ, III etap

    Obserwacje:
    1. Każdy wierzchołek siatki ma parzysty stopień (6 w środku, 4 na bokach, 2 w rogach),
       więc da się narysować każdą krawędź dokładnie raz (cykl Eulera).
    2. Rysujemy poziome pasy od dołu. Pas z dolnym bokiem długości m (m = N, N-1, ..., 1):
       idziemy w prawo po dolnej linii (A^m), a wracamy zygzakiem (EC)^(m-1)E. Zygzak rysuje
       wszystkie ukośne krawędzie pasa poza jego lewym bokiem i kończy w lewym dolnym rogu
       następnego pasa.
    3. Po ostatnim pasie stoimy na szczycie i schodzimy lewym bokiem piramidy: C^N
       (to dokładnie pominięte lewe boki pasów).
    4. Powtórzenie X^n zapisujemy jako 9[X^(n div 9)] X^(n mod 9) (rekurencyjnie) - O(log_9 N)
       znaków na kawałek, średnio ok. 36 znaków na pas, czyli <= 71 862 znaków dla N <= 2000.
    Złożoność: O(N log N).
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

// napis x powtórzony n razy w zapisie z cyframi (obs. 4)
string rep(const string &x, int n){
    if(n == 0) return "";
    if(n == 1) return x;
    string unit = x.size() == 1 ? x : "[" + x + "]"; // kZ dla litery, k[S] dla napisu
    if(n <= 9) return char('0' + n) + unit;
    string in = rep(x, n / 9);
    return (in.size() == 1 ? "9" + in : "9[" + in + "]") + rep(x, n % 9);
}

void solve(){
    int n;
    cin >> n;
    string res;
    for(int m = n; m >= 1; m--) res += rep("A", m) + rep("EC", m - 1) + "E"; // pas (obs. 2)
    res += rep("C", n); // lewy bok piramidy (obs. 3)
    cout << res << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

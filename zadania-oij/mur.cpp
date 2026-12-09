// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Mur (mur) - III OIG, etap III

    Obserwacje:
    1. Z punktu P wewnątrz wielokąta widać cały mur wtedy i tylko wtedy, gdy idąc po murze
       kąt widzenia z P rośnie ściśle monotonicznie - każdy promień z P trafia w mur
       dokładnie raz.
    2. Sprawdzamy znak iloczynu wektorowego (A_i - P) x (A_{i+1} - P) dla każdego odcinka:
       wszystkie muszą być tego samego ścisłego znaku. Znak przeciwny oznacza cofanie się
       kąta (część muru zasłonięta), a zero - odcinek leżący na linii wzroku (niewidoczny).
    3. Różnice współrzędnych do 2 * 10^9, iloczyn wektorowy do 8 * 10^18 - mieści się
       w long long.
    Złożoność: O(n) na miasto.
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
    int m;
    cin >> m;
    while(m--){
        int n;
        long long px, py;
        cin >> n >> px >> py;
        vector<long long> x(n), y(n);
        for(int i = 0; i < n; i++){ cin >> x[i] >> y[i]; x[i] -= px; y[i] -= py; }
        int dod = 0, uj = 0;
        for(int i = 0; i < n; i++){
            int j = (i + 1) % n;
            long long cr = x[i] * y[j] - y[i] * x[j];
            if(cr > 0) dod++;
            else if(cr < 0) uj++;
        }
        cout << ((dod == n || uj == n) ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Tyrolka (tyr) - XV OIJ, I etap

    Obserwacje:
    1. Minimalizacja |dy| / |dx| (dy != 0) to maksymalizacja |dx| / |dy|.
    2. Grupujemy drzewa według wysokości y. Optymalna para leży na DWÓCH SĄSIEDNICH poziomach:
       jeśli między y_p < y_q jest poziom y_r z punktem r, to |dx_pq| / dy_pq <=
       (|dx_pr| + |dx_rq|) / (dy_pr + dy_rq) <= max(|dx_pr| / dy_pr, |dx_rq| / dy_rq) (mediant).
    3. Dla dwóch sąsiednich poziomów największe |dx| daje para (min x jednego, max x drugiego)
       - wystarczy pamiętać min i max x na każdym poziomie.
    4. Ułamki porównujemy mnożąc na krzyż (iloczyny <= 4 * 10^10 - long long).
    Złożoność: O(N + max y).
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

const int MAXV = 200000;

void solve(){
    int n;
    cin >> n;
    vector<int> x(n + 1), mn(MAXV + 1, 0), mx(MAXV + 1, 0); // mn/mx - numer drzewa z min/max x na poziomie
    for(int i = 1; i <= n; i++){
        int y;
        cin >> x[i] >> y;
        if(!mn[y] || x[i] < x[mn[y]]) mn[y] = i;
        if(!mx[y] || x[i] > x[mx[y]]) mx[y] = i;
    }
    long long bestDx = -1, bestDy = 1; // najlepszy stosunek |dx| / dy
    int ai = 0, bi = 0, prev = 0;      // prev - poprzedni niepusty poziom
    for(int y = 1; y <= MAXV; y++){
        if(!mn[y]) continue;
        if(prev){
            long long dy = y - prev;
            int cand[2][2] = {{mn[prev], mx[y]}, {mx[prev], mn[y]}};
            for(auto &c : cand){
                long long dx = abs(x[c[0]] - x[c[1]]);
                if(dx * bestDy > bestDx * dy){ bestDx = dx; bestDy = dy; ai = c[0]; bi = c[1]; }
            }
        }
        prev = y;
    }
    cout << ai << ' ' << bi << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

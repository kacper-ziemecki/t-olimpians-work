// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przydzial szkol do numerow to najtansze skojarzenie w grafie dwudzielnym: szkola i z numerem j kosztuje k * |m - j|, gdy j lezy w przedziale tolerancji.
// 2. Niedozwolone pary dostaja bardzo duzy koszt. Gdy wynik jest az tak duzy, przydzial nie istnieje.
// 3. Dla n = 200 wystarcza algorytm wegierski w czasie O(n^3): dokladamy szkoly po jednej i szukamy najtanszej sciezki powiekszajacej z potencjalami u, v.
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

const long long INF = 1e10;
long long a[205][205], u[205], v[205], mn[205];
int p[205], skad[205]; // p[j] - szkola z numerem j, skad - poprzedni numer na sciezce

void solve(){
    int n;
    cin >> n;
    for(int i = 1; i <= n; i++){
        int m, l, r, k;
        cin >> m >> l >> r >> k;
        for(int j = 1; j <= n; j++) a[i][j] = l <= j && j <= r ? k * abs(m - j) : INF;
    }
    for(int i = 1; i <= n; i++){
        vector<bool> byl(n + 1);
        fill(mn, mn + n + 1, 1e18);
        p[0] = i;
        int j0 = 0;
        do{ // Dijkstra po numerach
            byl[j0] = 1;
            int i0 = p[j0], j1 = 0;
            long long d = 1e18;
            for(int j = 1; j <= n; j++) if(!byl[j]){
                long long c = a[i0][j] - u[i0] - v[j];
                if(c < mn[j]) mn[j] = c, skad[j] = j0;
                if(mn[j] < d) d = mn[j], j1 = j;
            }
            for(int j = 0; j <= n; j++){
                if(byl[j]) u[p[j]] += d, v[j] -= d;
                else mn[j] -= d;
            }
            j0 = j1;
        }while(p[j0]);
        while(j0) p[j0] = p[skad[j0]], j0 = skad[j0]; // odwrocenie sciezki
    }
    long long wyn = 0;
    for(int j = 1; j <= n; j++) wyn += a[p[j]][j];
    if(wyn >= INF) cout << "NIE" << endl;
    else cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

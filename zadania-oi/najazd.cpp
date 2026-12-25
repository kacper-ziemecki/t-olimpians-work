// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trojkat o wierzcholkach i, j, k to cala wyspa bez trzech rozlacznych kawalkow odcietych przez jego boki.
// 2. Dla kazdej pary (i, j) liczymy odc[i][j] - sume fabryk scisle po stronie wierzcholkow i+1..j-1, czyli na lewo od i -> j (wierzcholki ida zgodnie z zegarem).
// 3. Patrzac z wierzcholka i, kierunki do kolejnych wierzcholkow obracaja sie w jedna strone. Dla kazdej fabryki szukamy binarnie pierwszego j, przy ktorym jest juz odcieta, i robimy sumy prefiksowe. Razem O(n * m * log n).
// 4. Potem sprawdzamy wszystkie trojkaty w O(n^3 / 6).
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

int n, m;
int x[600], y[600], fx[10005], fy[10005], fw[10005];
int odc[600][600], odcT[600][600]; // odcT[i][j] = odc[j][i], zeby czytac pamiec po kolei

void solve(){
    cin >> n;
    for(int i = 0; i < n; i++) cin >> x[i] >> y[i];
    cin >> m;
    int suma = 0;
    for(int i = 0; i < m; i++) cin >> fx[i] >> fy[i] >> fw[i], suma += fw[i];
    for(int i = 0; i < n; i++){
        vector<int> od(n + 1); // od[k] - fabryki odciete dopiero od wierzcholka i + k
        for(int f = 0; f < m; f++){
            int a = fx[f] - x[i], b = fy[f] - y[i], l = 1, p = n;
            while(l < p){
                int s = (l + p) / 2, j = (i + s) % n;
                if((x[j] - x[i]) * b - (y[j] - y[i]) * a > 0) p = s;
                else l = s + 1;
            }
            od[l] += fw[f];
        }
        int s = 0;
        for(int k = 1; k < n; k++){
            int j = (i + k) % n;
            s += od[k];
            odc[i][j] = odcT[j][i] = s;
        }
    }
    int wyn = INT_MIN;
    for(int i = 0; i < n; i++)
        for(int j = i + 1; j < n; j++){
            int r = suma - odc[i][j];
            for(int k = j + 1; k < n; k++) wyn = max(wyn, r - odc[j][k] - odcT[i][k]);
        }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

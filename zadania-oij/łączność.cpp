// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Łączność (lacznosc) - IX OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Wiadomość idzie ścieżką 1 = g0 < g1 < ... < gk = n, a każdy odcinek musi być bezpieczny:
       żadna wieża nie może być w odległości <= r od odcinka. Liczymy ścieżki DP:
       ile[j] = suma ile[i] po i < j z bezpiecznym odcinkiem (i, j).
    2. Odległość punktu od odcinka: jeśli rzut wypada poza odcinek - odległość do bliższego końca,
       w przeciwnym razie |iloczyn wektorowy| / |AB|. Porównujemy kwadraty na liczbach
       całkowitych: cross^2 <= r^2 |AB|^2 (bez błędów zaokrągleń).
    3. Wynik modulo 10^9 + 33.
    Złożoność: O(n^2 m).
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

const long long MOD = 1e9 + 33;

void solve(){
    int n, m;
    long long r;
    cin >> n >> m >> r;
    vector<long long> gx(n), gy(n), wx(m), wy(m);
    for(int i = 0; i < n; i++) cin >> gx[i] >> gy[i];
    for(int i = 0; i < m; i++) cin >> wx[i] >> wy[i];
    // czy odcinek między grupami i, j omija wszystkie wieże
    auto bezpieczny = [&](int i, int j){
        long long abx = gx[j] - gx[i], aby = gy[j] - gy[i], L = abx * abx + aby * aby;
        for(int w = 0; w < m; w++){
            long long apx = wx[w] - gx[i], apy = wy[w] - gy[i];
            long long bpx = wx[w] - gx[j], bpy = wy[w] - gy[j];
            long long licz, mian = 1; // kwadrat odległości = licz / mian
            if(L == 0 || apx * abx + apy * aby <= 0) licz = apx * apx + apy * apy;        // najbliżej A
            else if(bpx * abx + bpy * aby >= 0) licz = bpx * bpx + bpy * bpy;            // najbliżej B
            else { long long cr = abx * apy - aby * apx; licz = cr * cr; mian = L; }       // rzut na odcinek
            if(licz <= r * r * mian) return false;
        }
        return true;
    };
    vector<long long> ile(n, 0);
    ile[0] = 1;
    for(int j = 1; j < n; j++)
        for(int i = 0; i < j; i++)
            if(ile[i] && bezpieczny(i, j)) ile[j] = (ile[j] + ile[i]) % MOD;
    cout << ile[n - 1] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

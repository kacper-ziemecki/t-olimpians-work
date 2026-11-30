// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Diody (dio) - XX OIJ, III etap

    Obserwacje:
    1. Idziemy od lewej: jeśli przed diodą i świeci się y diod, to po niej świeci się
       g_i(y) = y + [y >= A_i].
    2. Podmiana diody j: przed nią świeci c_{j-1} diod (jak w oryginale, c liczymy symulacją),
       a z nią c_{j-1} + 1. Wynik = F_j(c_{j-1} + 1), gdzie F_j(y) = końcowa liczba świecących diod,
       jeśli po diodzie j świeci się y diod.
    3. F_N(y) = y, a F_{j-1}(y) = F_j(g_j(y)), czyli F_j(y) dla y < A_j oraz F_j(y + 1) dla y >= A_j.
       Trzymając F_j jako tablicę wartości [F_j(0), F_j(1), ...], tablica F_{j-1} to tablica F_j
       z USUNIĘTYM elementem o indeksie A_j (jeśli A_j wychodzi poza tablicę - nic się nie zmienia).
    4. Idziemy od j = N do 1, tablicę trzymamy w drzewie pbds: odczyt k-tego elementu
       i usunięcie k-tego w O(log N). Wystarczą argumenty y z [0, N + 1].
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

void solve(){
    int n;
    cin >> n;
    vector<int> a(n + 1), c(n + 1, 0); // c[i] = ile diod świeci wśród 1..i w oryginalnym układzie
    for(int i = 1; i <= n; i++){
        cin >> a[i];
        c[i] = c[i - 1] + (c[i - 1] >= a[i]);
    }

    pbds s; // k-ty (od 0) element zbioru = F_j(k)  (obs. 3)
    for(int y = 0; y <= n + 1; y++) s.insert(y); // F_N(y) = y
    vector<int> ans(n + 1);
    for(int j = n; j >= 1; j--){
        ans[j] = *s.find_by_order(c[j - 1] + 1);                    // obs. 2
        if(a[j] < (int)s.size()) s.erase(s.find_by_order(a[j]));   // F_j -> F_{j-1}
    }

    for(int j = 1; j <= n; j++) cout << ans[j] << " \n"[j == n];
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

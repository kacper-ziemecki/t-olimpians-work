// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trojkaty tworza drzewo, a ruch to odciecie liscia. Wygrywa ten, kto odetnie czarny lisc.
// 2. Jesli czarny trojkat jest od razu lisciem (ma dwa boki wielokata), pierwszy gracz wygrywa.
// 3. Inaczej nikt nie chce zrobic z czarnego liscia. Przegrywa ten, kto musi: gdy zostaly 3 trojkaty, a czarny jest w srodku.
// 4. Dopoki trojkatow jest wiecej niz 3, zawsze istnieje bezpieczny ruch, wiec liczy sie tylko parzystosc.
// 5. Pierwszy wygrywa, gdy trojkatow (n - 2) jest parzyscie wiele, czyli gdy n jest parzyste.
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
    int n, t[3];
    cin >> n >> t[0] >> t[1] >> t[2]; // wystarczy czarny trojkat
    sort(t, t + 3);
    int boki = (t[1] - t[0] == 1) + (t[2] - t[1] == 1) + (t[2] - t[0] == n - 1);
    cout << (boki >= 2 || n % 2 == 0 ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

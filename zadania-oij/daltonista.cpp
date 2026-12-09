// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Daltonista (daltonista) - IX OIG, zawody drużynowe, etap I

    Obserwacje:
    1. W najgorszym przypadku brakuje pary koloru, którego jest najmniej: można wziąć wszystkie skarpetki
       pozostałych kolorów i jedną tego koloru, czyli suma - min + 1 skarpetek bez pary tego koloru.
    2. Jedna skarpetka więcej gwarantuje parę każdego koloru: wynik = C + N + Z - min + 2.
    Złożoność: O(1).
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
    int C, N, Z;
    cin >> C >> N >> Z;
    cout << C + N + Z - min({C, N, Z}) + 2 << endl; // najgorszy przypadek + 1
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Podzielność iloczynu II (ilo) - XX OIJ, II etap

    Obserwacje:
    1. 6 = 2 * 3, więc iloczyn NIE jest podzielny przez 6 <=> iloczyn jest nieparzysty
       (żaden element nie jest parzysty) LUB iloczyn nie dzieli się przez 3 (żaden element
       nie dzieli się przez 3).
    2. Każdy "zły" element (parzysty / podzielny przez 3) naprawiamy jednym ruchem: x -> x - 1.
       x >= 2, więc x - 1 >= 1 jest dodatnie, a x - 1 nie dzieli się już przez 2 / 3.
       Szybciej niż 1 ruch na zły element się nie da.
    3. Odpowiedź = min(liczba parzystych, liczba podzielnych przez 3) - poprawiamy tylko
       elementy tańszej grupy.
    Złożoność: O(N).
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
    vector<int> a(n);
    int parz = 0, trzy = 0; // ile elementów dzieli się przez 2, a ile przez 3
    for(auto &x : a){
        cin >> x;
        parz += (x % 2 == 0);
        trzy += (x % 3 == 0);
    }

    int m = (parz <= trzy ? 2 : 3); // tańsza opcja: wszystko niepodzielne przez m (obs. 3)
    cout << min(parz, trzy) << endl;
    for(int i = 0; i < n; i++)
        cout << (a[i] % m == 0 ? a[i] - 1 : a[i]) << " \n"[i == n - 1];
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

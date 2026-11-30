// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kulki (kul) - XV OIJ, III etap (sesja próbna)

    Obserwacje:
    1. Są dwa stany końcowe: białe na górze albo białe na dole - liczymy oba i bierzemy minimum.
    2. Dla ustalonego celu idziemy od lewej i pamiętamy nadmiar białych kulek w górnym (p)
       i dolnym (q) rzędzie na prefiksie kolumn (ujemny = niedobór). Każda kulka, która musi
       przejść przez granicę kolumn i | i+1, kosztuje tam jeden ruch: płacimy |p| + |q|.
    3. Jeśli p i q mają przeciwne znaki, to nadmiar z jednego rzędu i niedobór w drugim
       opłaca się zlikwidować od razu zamianą pionową (koszt 1 zamiast przesuwania obu dalej):
       min(|p|, |q|) zamian w bieżącej kolumnie.
    4. Wynik może być rzędu N^2 - long long.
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

int n;
string g, d; // górny i dolny rząd

// koszt, gdy białe (B) mają skończyć w górnym rzędzie (topWhite) albo w dolnym
long long koszt(bool topWhite){
    long long p = 0, q = 0, ans = 0;
    for(int i = 0; i < n; i++){
        p += (g[i] == 'B') - (topWhite ? 1 : 0);
        q += (d[i] == 'B') - (topWhite ? 0 : 1);
        if((p > 0 && q < 0) || (p < 0 && q > 0)){ // zamiany pionowe w tej kolumnie
            long long k = min(llabs(p), llabs(q));
            ans += k;
            p += (p > 0 ? -k : k);
            q += (q > 0 ? -k : k);
        }
        ans += llabs(p) + llabs(q); // przejście przez granicę z następną kolumną
    }
    return ans;
}

void solve(){
    cin >> n >> g >> d;
    cout << min(koszt(true), koszt(false)) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

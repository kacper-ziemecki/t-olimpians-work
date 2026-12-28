// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Krazek dotrze do walca i tylko wtedy, gdy zmiesci sie we wszystkich walcach powyzej. Liczy sie wiec minimum prefiksowe srednic.
// 2. Minima prefiksowe nie rosna w dol, a kazdy krazek zatrzymuje sie wyzej niz poprzedni.
// 3. Wystarczy jeden wskaznik idacy od dna w gore: dla kolejnego krazka cofamy sie o 1 i dalej, dopoki minimum jest mniejsze od krazka.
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

int r[300005];

void solve(){
    int n, m;
    cin >> n >> m;
    r[0] = 2e9;
    for(int i = 1; i <= n; i++) cin >> r[i], r[i] = min(r[i], r[i - 1]);
    int poz = n + 1;
    while(m--){
        int k;
        cin >> k;
        if(poz) poz--;
        while(poz && r[poz] < k) poz--;
    }
    cout << poz << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

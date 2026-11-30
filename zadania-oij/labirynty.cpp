// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Labirynty (lab) - XVII OIJ, II etap

    Obserwacje:
    1. Gra jest wykonalna <=> po każdej planszy liczba diamentów jest >= 0 (miecz kupujemy, mając
       co najmniej tyle diamentów, ile kosztuje).
    2. Zamiana potwora o koszcie c zmienia bilans o +2c (zamiast -c dostajemy +c) i to na wszystkich
       późniejszych prefiksach. Wybór potworów do zamiany można robić "z opóźnieniem".
    3. Zachłannie: idziemy od lewej, pokonanych potworów trzymamy w kopcu (max). Gdy bilans spadnie
       poniżej zera, zamieniamy NAJDROŻSZEGO dotąd potwora (także bieżącego) - póki bilans < 0.
       Wymiana argumentu: przy tej samej liczbie zamian zachłanny ma zawsze największy możliwy bilans,
       więc nigdy nie potrzebuje więcej zamian niż optimum.
    4. Bilans może dojść do 2 * 5 * 10^5 * 10^9 = 10^15 - long long.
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

typedef long long ll;

void solve(){
    int n;
    cin >> n;
    ll bilans = 0;
    int zamiany = 0;
    priority_queue<ll> potwory; // koszty pokonanych (jeszcze nie zamienionych) potworów
    for(int i = 0; i < n; i++){
        ll a;
        cin >> a;
        bilans += a;
        if(a < 0) potwory.push(-a);
        while(bilans < 0){ // obs. 3: zamieniamy najdroższego potwora
            bilans += 2 * potwory.top();
            potwory.pop();
            zamiany++;
        }
    }
    cout << zamiany << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ustalamy pierwsze slowo i patrzymy, gdzie w nim konczy sie wspolny fragment.
// 2. Dla drugiego slowa w liczymy, jak dlugi fragment konczacy sie na pozycji i pierwszego slowa wystepuje w w. To zwykle dp na najdluzszy wspolny sufiks.
// 3. Krotszy sufiks tez wystepuje w w, wiec dla pozycji i bierzemy minimum po wszystkich slowach. Wynik to maksimum po i.
// 4. Koszt to 4 * 2000^2 operacji.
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
    string a, w;
    cin >> n >> a;
    int dl = a.size(), wyn = 0;
    vector<int> naj(dl); // najdluzszy dobry fragment konczacy sie na i
    for(int i = 0; i < dl; i++) naj[i] = i + 1;
    while(--n){
        cin >> w;
        vector<int> dp(w.size() + 1); // dp[j] - wspolny sufiks a[0..i] oraz w[0..j-1]
        for(int i = 0; i < dl; i++){
            int mx = 0;
            for(int j = w.size(); j >= 1; j--){
                dp[j] = a[i] == w[j - 1] ? dp[j - 1] + 1 : 0;
                mx = max(mx, dp[j]);
            }
            naj[i] = min(naj[i], mx);
        }
    }
    for(int x : naj) wyn = max(wyn, x);
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

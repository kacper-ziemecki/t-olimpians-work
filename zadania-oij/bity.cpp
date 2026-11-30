// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Bity (bit) - XVIII OIJ, III etap (zadanie próbne)

    Obserwacje:
    1. Traktujemy 1 jako +1, a 0 jako -1. Fragment ma tyle samo zer co jedynek <=> jego suma to 0
       <=> sumy prefiksowe przed jego początkiem i na jego końcu są równe.
    2. Dla każdej wartości sumy prefiksowej pamiętamy, gdzie wystąpiła pierwszy raz. Najdłuższy dobry
       fragment kończący się w i ma długość i - pierwsze[pref_i].
    Złożoność: O(n).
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
    string s;
    cin >> s;
    int n = s.size();
    vector<int> pierwsze(2 * n + 1, INT_MIN); // indeks przesunięty o n; INT_MIN = jeszcze nie było
    pierwsze[n] = -1;                         // pusty prefiks (suma 0) "kończy się" na -1
    int pref = 0, best = 0;
    for(int i = 0; i < n; i++){
        pref += (s[i] == '1' ? 1 : -1);
        if(pierwsze[pref + n] == INT_MIN) pierwsze[pref + n] = i;
        else best = max(best, i - pierwsze[pref + n]); // obs. 2
    }
    cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

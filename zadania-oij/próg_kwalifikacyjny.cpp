// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Próg kwalifikacyjny (kwa) - XIV OIJ, I etap (tura ukryta)

    Obserwacje:
    1. Mając rozwiązać k zadań, najwięcej punktów daje k najwyżej punktowanych zadań.
    2. Sortujemy wartości malejąco i liczymy sumy prefiksowe S_k (rosnące, do 2 * 10^14 - long long).
    3. Dla progu P odpowiedzią jest najmniejsze k z S_k >= P - wyszukiwanie binarne (lower_bound).
    Złożoność: O((N + Q) log N).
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
    vector<long long> v(n);
    for(auto &x : v) cin >> x;
    sort(v.rbegin(), v.rend());
    vector<long long> pre(n + 1, 0);
    for(int i = 0; i < n; i++) pre[i + 1] = pre[i] + v[i];
    int q;
    cin >> q;
    while(q--){
        long long p;
        cin >> p;
        cout << lower_bound(pre.begin(), pre.end(), p) - pre.begin() << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

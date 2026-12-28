// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ciag jest poprawnym kodem <=> b[i] < i dla kazdego i (przed i-tym wyrazem jest tylko i-1 liczb).
// 2. Odtwarzamy od konca: wsrod i liczb, ktore zostaly, dokladnie b[i] jest wiekszych od a[i],
//    wiec a[i] jest (i - b[i])-ta najmniejsza z pozostalych liczb.
// 3. Potrzebna struktura: usun i znajdz k-ty najmniejszy element - drzewo pbds, O(n log n).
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
    vector<int> b(n), a(n);
    pbds zostaly;
    bool ok = true;
    for(int i = 0; i < n; i++){
        cin >> b[i];
        if(b[i] > i) ok = false;
        zostaly.insert(i + 1);
    }
    if(!ok){
        cout << "NIE" << endl;
        return;
    }
    for(int i = n - 1; i >= 0; i--){
        auto it = zostaly.find_by_order(i - b[i]);
        a[i] = *it;
        zostaly.erase(it);
    }
    for(int x : a) cout << x << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Najciezsza osoba plynie z kims albo sama. Najlepiej dobrac jej najlzejsza, jesli razem sie mieszcza.
// 2. Jesli nie miesci sie nawet z najlzejsza, musi plynac sama.
// 3. Po posortowaniu wystarcza dwa wskazniki: na najlzejsza i najciezsza osobe.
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
    int w, n;
    cin >> w >> n;
    vector<int> a(n);
    for(int &x : a) cin >> x;
    sort(a.begin(), a.end());
    int l = 0, r = n - 1, wyn = 0;
    while(l <= r){
        if(l < r && a[l] + a[r] <= w) l++;
        r--;
        wyn++;
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

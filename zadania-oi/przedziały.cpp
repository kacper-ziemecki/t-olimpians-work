// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Sortujemy przedzialy po poczatku i trzymamy aktualny laczony przedzial.
// 2. Jesli nastepny zaczyna sie nie dalej niz koniec aktualnego, to je laczymy. Inaczej aktualny jest gotowy.
// 3. Liczby sa rzeczywiste, wiec [1, 4] i [5, 6] nie lacza sie.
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
    vector<pair<int,int>> p(n);
    for(auto &x : p) cin >> x.first >> x.second;
    sort(p.begin(), p.end());
    auto akt = p[0];
    for(auto &x : p){
        if(x.first <= akt.second) akt.second = max(akt.second, x.second);
        else {
            cout << akt.first << ' ' << akt.second << endl;
            akt = x;
        }
    }
    cout << akt.first << ' ' << akt.second << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

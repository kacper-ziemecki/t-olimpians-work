// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Sortowanie biżuterii (sor) - I OIG, etap I

    Obserwacje:
    1. Sortujemy łańcuchy po parze (długość, łańcuch) - przy równej długości porównanie
       łańcuchów to dokładnie porządek leksykograficzny z treści.
    Złożoność: O(N log N * L), L <= 200.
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
    vector<string> s(n);
    for(auto &x : s) cin >> x;
    sort(s.begin(), s.end(), [](const string &a, const string &b){
        if(a.size() != b.size()) return a.size() < b.size();
        return a < b;
    });
    for(auto &x : s) cout << x << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

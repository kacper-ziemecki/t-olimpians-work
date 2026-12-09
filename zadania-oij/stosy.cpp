// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Stosy (sto) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Wysokości stosów tylko rosną, więc kolejne nagrodzone budowle muszą tworzyć łańcuch
       (A, B) <= (A', B') po obu współrzędnych - i każdy taki łańcuch da się przejść.
    2. Sortujemy po A (a przy równych po B) i szukamy najdłuższego niemalejącego podciągu B
       (upper_bound).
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

void solve(){
    int n;
    cin >> n;
    vector<pair<int,int>> p(n);
    for(auto &[a, b] : p) cin >> a >> b;
    sort(p.begin(), p.end());
    vector<int> d; // d[k] - najmniejsze możliwe B na końcu łańcucha długości k + 1
    for(auto &[a, b] : p){
        auto it = upper_bound(d.begin(), d.end(), b);
        if(it == d.end()) d.pb(b);
        else *it = b;
    }
    cout << d.size() << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

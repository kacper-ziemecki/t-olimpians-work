// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Szkolenie (szk) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Wystarczy policzyć, na ile kursów zapisał się każdy uczeń (suma długości list <= 10^6).
    2. Wynik to pierwszy (najmniejszy numer) uczeń z maksymalnym licznikiem.
    Złożoność: O(m + suma l_i).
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
    int n, m;
    cin >> n >> m;
    vector<int> cnt(m + 1, 0);
    for(int i = 0; i < n; i++){
        int l;
        cin >> l;
        while(l--){ int a; cin >> a; cnt[a]++; }
    }
    cout << max_element(cnt.begin() + 1, cnt.end()) - cnt.begin() << endl; // pierwsze maksimum
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

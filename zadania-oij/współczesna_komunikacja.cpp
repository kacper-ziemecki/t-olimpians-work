// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Współczesna komunikacja (kom) - X OIG, zawody indywidualne, etap III

    Obserwacje:
    1. Osobę opisuje maska k <= 13 bitów, czyli co najwyżej 8192 różnych masek. Liczymy cnt[maska].
    2. Dwie osoby mogą rozmawiać, gdy (maska_a & maska_b) != 0. Przeglądamy wszystkie pary masek
       a < b (~3.4 * 10^7 par): dodajemy cnt[a] * cnt[b], a dla a == b (a != 0) dodajemy C(cnt[a], 2).
    Złożoność: O(n k + 4^k / 2).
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
    int n, k;
    cin >> n >> k;
    vector<long long> cnt(1 << k, 0);
    for(int i = 0; i < n; i++){
        string s;
        cin >> s;
        int m = 0;
        for(char c : s) m = m * 2 + (c - '0');
        cnt[m]++;
    }
    long long wynik = 0;
    for(int a = 1; a < (1 << k); a++){
        if(!cnt[a]) continue;
        wynik += cnt[a] * (cnt[a] - 1) / 2;          // pary w obrębie tej samej maski
        for(int b = a + 1; b < (1 << k); b++)
            if((a & b) && cnt[b]) wynik += cnt[a] * cnt[b];
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

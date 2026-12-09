// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ranking (rnk) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Niech s_1 > s_2 > ... > s_2n >= 0 i d_j = s_j - s_(j+1) >= 1. Drużyny są równoliczne, więc
       różnica sum (nasi - rywale) = suma po j < 2n z d_j * P_j, gdzie P_j to prefiks znaków (+1 nasz, -1 rywal).
    2. k >= s_1 = s_2n + suma d_j, więc najlepiej s_2n = 0, wszystkie d_j = 1 (k = 2n - 1), a nadwyżkę
       E = k - (2n - 1) dać przy największym P_j = M.
    3. Różnica = baza + E * M, baza = suma P_j. Jeśli baza >= 1: k = 2n - 1; jeśli M <= 0: NIE;
       wpp. E = ceil((1 - baza) / M).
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
    int n;
    cin >> n;
    vector<int> a(2 * n);
    for(auto &x : a) cin >> x;
    for(int druzyna = 1; druzyna <= 2; druzyna++){
        long long P = 0, baza = 0, M = LLONG_MIN;
        for(int j = 0; j < 2 * n - 1; j++){
            P += (a[j] == druzyna ? 1 : -1);
            baza += P;
            M = max(M, P);
        }
        if(baza >= 1) cout << 2 * n - 1 << endl;
        else if(M <= 0) cout << "NIE" << endl;
        else cout << 2 * n - 1 + (1 - baza + M - 1) / M << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

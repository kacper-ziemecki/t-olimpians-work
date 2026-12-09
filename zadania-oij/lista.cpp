// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Lista (lis) - II OIG, etap II

    Obserwacje:
    1. Na pozycji p (od 1) listy L_1 stoi n - k + p dla p <= k oraz p - k dla p > k.
    2. Suma prefiksu S(q) liczy się wzorem na sumę ciągu arytmetycznego:
       q <= k:  S(q) = q (n - k) + q (q + 1) / 2,
       q > k:   S(q) = S(k) + (q - k)(q - k + 1) / 2.
    3. Wynik to S(j) - S(i - 1); wartości do ok. 5 * 10^17, więc long long.
    Złożoność: O(1).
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

long long n, k;

long long S(long long q){ // suma pierwszych q elementów listy L_1
    if(q <= k) return q * (n - k) + q * (q + 1) / 2;
    return k * (n - k) + k * (k + 1) / 2 + (q - k) * (q - k + 1) / 2;
}

void solve(){
    long long i, j;
    cin >> n >> k >> i >> j;
    cout << S(j) - S(i - 1) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Dwukrotność sumy cyfr (sum) - XV OIJ, I etap

    Obserwacje:
    1. X <= 10^18 ma co najwyżej 19 cyfr, więc A_2 = 2 * s(X) <= 2 * 9 * 18 = 324.
       Od drugiego wyrazu wszystkie wartości są małe (< 1000).
    2. Każdy wyraz zależy tylko od poprzedniego, więc ciąg od A_2 wpada w cykl
       po co najwyżej ~1000 krokach.
    3. Symulujemy, zapamiętując pierwsze wystąpienie każdej wartości. Gdy wartość się powtórzy,
       znamy początek i długość cyklu - A_N wyznaczamy resztą z dzielenia.
    Złożoność: O(1000) (niezależnie od N).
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

long long nast(long long v){ // 2 * suma cyfr v
    long long s = 0;
    while(v > 0){ s += v % 10; v /= 10; }
    return 2 * s;
}

void solve(){
    long long n, x;
    cin >> n >> x;
    if(n == 1){ cout << x << endl; return; }

    vector<long long> seq;          // seq[k] = A_{k+2}
    vector<int> first(1000, -1);    // pierwsza pozycja wartości w seq
    long long v = nast(x);
    while(first[v] == -1){
        first[v] = seq.size();
        seq.pb(v);
        v = nast(v);
    }
    long long start = first[v], len = (long long)seq.size() - start; // cykl
    long long idx = n - 2;
    if(idx < (long long)seq.size()) cout << seq[idx] << endl;
    else cout << seq[start + (idx - start) % len] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

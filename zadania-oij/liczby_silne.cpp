// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Liczby silne (sil) - XV OIJ, III etap

    Obserwacje:
    1. 15! < 10^13 < 16!, więc liczby silne <= 10^13 to sumy podzbiorów {1!, 2!, ..., 15!}
       - jest ich 2^15 - 1 = 32767.
    2. k! > 1! + 2! + ... + (k-1)!, więc różne podzbiory dają różne sumy (nie ma powtórzeń).
    3. Generujemy wszystkie, sortujemy i liczymy sumy prefiksowe. Odpowiedź na zapytanie [A, B]
       to różnica sum prefiksowych, a granice znajdujemy wyszukiwaniem binarnym.
    4. Suma wszystkich liczb silnych < 32767 * 1.5 * 10^12 - mieści się w long long.
    Złożoność: O(2^15 * 15 + Q log 2^15).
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
    const int K = 15;
    long long f[K];
    f[0] = 1;
    for(int i = 1; i < K; i++) f[i] = f[i - 1] * (i + 1); // f[i] = (i+1)!

    vector<long long> v;
    for(int mask = 1; mask < (1 << K); mask++){
        long long s = 0;
        for(int i = 0; i < K; i++) if(mask >> i & 1) s += f[i];
        v.pb(s);
    }
    sort(v.begin(), v.end());
    vector<long long> pre(v.size() + 1, 0);
    for(size_t i = 0; i < v.size(); i++) pre[i + 1] = pre[i] + v[i];

    int q;
    cin >> q;
    while(q--){
        long long a, b;
        cin >> a >> b;
        int l = lower_bound(v.begin(), v.end(), a) - v.begin(); // pierwsza >= A
        int r = upper_bound(v.begin(), v.end(), b) - v.begin(); // pierwsza > B
        cout << pre[r] - pre[l] << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

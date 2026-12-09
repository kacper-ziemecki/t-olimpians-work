// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kwadraty liczb naturalnych (kwa) - XIII OIG, zawody indywidualne, etap III

    Obserwacje:
    1. Iloczyn a * b jest kwadratem wtedy i tylko wtedy, gdy a i b mają tę samą część
       bezkwadratową (iloczyn liczb pierwszych występujących w nieparzystej potędze).
    2. Część bezkwadratową liczymy dzieląc przez liczby pierwsze <= 1000. Zostaje r, którego
       czynniki pierwsze są > 1000, a r <= 10^9 < 1001^3 - więc r = 1, p, p^2 albo p * q.
       Do części bezkwadratowej dokładamy r, chyba że r jest kwadratem.
    3. Liczymy pary równych części bezkwadratowych (sortowanie). Wynik do ~4.5 * 10^10.
    Złożoność: O(n * 168 + n log n).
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
    vector<int> pr; // liczby pierwsze <= 1000
    for(int i = 2; i <= 1000; i++){
        bool ok = true;
        for(int p : pr) if(i % p == 0){ ok = false; break; }
        if(ok) pr.pb(i);
    }
    int n;
    cin >> n;
    vector<long long> f(n);
    for(int i = 0; i < n; i++){
        long long x, part = 1;
        cin >> x;
        for(int p : pr){
            int e = 0;
            while(x % p == 0){ x /= p; e ^= 1; }
            if(e) part *= p;
        }
        long long s = llround(sqrt((double)x));
        while(s * s > x) s--;
        while((s + 1) * (s + 1) <= x) s++;
        if(s * s != x) part *= x; // r = p lub p*q - wchodzi w całości
        f[i] = part;
    }
    sort(f.begin(), f.end());
    long long wynik = 0;
    for(int i = 0, j; i < n; i = j){
        j = i;
        while(j < n && f[j] == f[i]) j++;
        long long k = j - i;
        wynik += k * (k - 1) / 2;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

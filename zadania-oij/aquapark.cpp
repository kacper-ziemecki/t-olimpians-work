// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Aquapark (aqu) - III OIG, etap III

    Obserwacje:
    1. Obszar ratownika to "romb" |i - x| + |j - y| <= l. Po obrocie układu o 45 stopni
       (u = i + j, v = i - j + n) romb staje się kwadratem |u - u0| <= l, |v - v0| <= l.
    2. W obróconej tablicy (2n+1) x (2n+1) liczymy sumy prefiksowe 2D; każde zapytanie to
       suma prostokąta przyciętego do tablicy (pola spoza polany mają wartość 0).
    3. Sumy do 10^12 - long long.
    Złożoność: O(n^2 + r).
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
    int n, r;
    cin >> n >> r;
    int M = 2 * n + 2;
    vector<long long> S((size_t)M * M, 0); // S[u][v] - suma prefiksowa, indeksy od 1
    auto at = [&](int u, int v) -> long long& { return S[(size_t)u * M + v]; };
    for(int i = 1; i <= n; i++) for(int j = 1; j <= n; j++){
        int a;
        cin >> a;
        at(i + j, i - j + n) += a; // u = i + j w [2, 2n], v = i - j + n w [1, 2n - 1]
    }
    for(int u = 1; u < M; u++) for(int v = 1; v < M; v++)
        at(u, v) += at(u - 1, v) + at(u, v - 1) - at(u - 1, v - 1);
    auto suma = [&](int u1, int u2, int v1, int v2) -> long long {
        u1 = max(u1, 1); v1 = max(v1, 1); u2 = min(u2, M - 1); v2 = min(v2, M - 1);
        if(u1 > u2 || v1 > v2) return 0;
        return at(u2, v2) - at(u1 - 1, v2) - at(u2, v1 - 1) + at(u1 - 1, v1 - 1);
    };
    string out;
    for(int q = 0; q < r; q++){
        int x, y, l;
        cin >> x >> y >> l;
        int u = x + y, v = x - y + n;
        out += to_string(suma(u - l, u + l, v - l, v + l));
        out += '\n';
    }
    cout << out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

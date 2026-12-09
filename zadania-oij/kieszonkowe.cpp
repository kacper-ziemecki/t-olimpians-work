// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kieszonkowe (kieszonkowe) - VIII OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Ze stosika bierzemy 0, 1 (górna a) lub 2 monety (a + b).
    2. Jeśli a >= b, to obie monety można traktować jako niezależne - górną i tak opłaca się
       wziąć wcześniej. Wrzucamy je do wspólnej puli S i bierzemy największe.
    3. Jeśli a < b, stosik to "para" o wartości a + b za 2 ruchy. Co najwyżej jedna para
       może być wzięta tylko częściowo (dwie częściowe a_i >= a_j: zamiana a_j na b_i > a_i
       jest lepsza).
    4. Pary sortujemy malejąco po a + b. Dla p pełnych par (najlepsze p) dobieramy K - 2p
       największych z S, albo dodatkowo jedną częściową: największe a spoza top p lub
       top p + 1 par bez najmniejszego b wśród nich. Sumy prefiksowe dają O(1) na p.
    5. Wynik do ~2 * 10^15 - long long.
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
    long long K;
    cin >> n >> K;
    vector<int> a(n);
    for(auto &x : a) cin >> x;
    vector<int> S;               // monety niezależne (stosiki z a >= b)
    vector<pair<int,int>> P;     // stosiki z a < b jako pary (a, b)
    S.reserve(2 * n);
    for(int i = 0; i < n; i++){
        int b;
        cin >> b;
        if(a[i] >= b){ S.pb(a[i]); S.pb(b); }
        else P.pb({a[i], b});
    }
    vector<int>().swap(a);
    sort(S.rbegin(), S.rend());
    sort(P.begin(), P.end(), [](const pair<int,int> &x, const pair<int,int> &y){
        return (long long)x.first + x.second > (long long)y.first + y.second;
    });
    int s = S.size(), m = P.size();
    vector<long long> pS(s + 1, 0); // sumy prefiksowe największych z S
    for(int i = 0; i < s; i++) pS[i + 1] = pS[i] + S[i];
    vector<int> sufA(m + 1, 0), minB(m, 0); // max a na sufiksie, min b na prefiksie par
    for(int i = m - 1; i >= 0; i--) sufA[i] = max(sufA[i + 1], P[i].first);
    for(int i = 0; i < m; i++) minB[i] = min(i ? minB[i - 1] : INT_MAX, P[i].second);
    long long best = 0, pary = 0; // pary = suma p najlepszych par
    for(int p = 0; p <= m && 2LL * p <= K; p++){
        long long r = K - 2LL * p; // ruchy na pulę S
        if(r <= s) best = max(best, pary + pS[r]);
        if(p < m && r >= 1 && r - 1 <= s){
            // jedna para częściowo: osobne a albo top p + 1 par bez najmniejszego b
            long long bonus = max((long long)sufA[p], (long long)P[p].first + P[p].second - minB[p]);
            best = max(best, pary + bonus + pS[r - 1]);
        }
        if(p < m) pary += (long long)P[p].first + P[p].second;
    }
    cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Łańcuchy górskie (lan) - Letni obóz treningowy OIJ 2020, dzień 2

    Obserwacje:
    1. Każde miasto opisujemy maską M bitów: po której stronie każdej prostej leży (znak a x + b y + c).
       Miasta o tej samej masce leżą w tym samym regionie - łączymy je za darmo.
    2. Droga między miastami musi przeciąć każdą prostą rozdzielającą je (nieparzyście wiele razy),
       a odcinek przecina każdą z nich dokładnie raz - koszt drogi = liczba różnych bitów masek
       (popcount z XOR). Przejście przez punkt przecięcia dwóch prostych też kosztuje 2.
    3. Szukamy więc minimalnego drzewa rozpinającego na różnych maskach. M prostych dzieli płaszczyznę
       na co najwyżej 1 + M + M(M-1)/2 <= 1276 regionów, więc wystarczy algorytm Prima O(R^2).
    Złożoność: O(N * M + R^2).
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

typedef unsigned long long ull;

void solve(){
    int n, m;
    cin >> n;
    vector<long long> x(n), y(n);
    for(int i = 0; i < n; i++) cin >> x[i] >> y[i];
    cin >> m;
    vector<ull> mask(n, 0);
    for(int j = 0; j < m; j++){
        long long a, b, c;
        cin >> a >> b >> c;
        for(int i = 0; i < n; i++)
            if(a * x[i] + b * y[i] + c > 0) mask[i] |= 1ULL << j;
    }
    sort(mask.begin(), mask.end());
    mask.erase(unique(mask.begin(), mask.end()), mask.end()); // różne regiony z miastami

    // Prim na grafie pełnym z wagą popcount(XOR)
    int r = mask.size();
    vector<int> dist(r, INT_MAX);
    vector<bool> in(r, false);
    dist[0] = 0;
    long long total = 0;
    for(int it = 0; it < r; it++){
        int v = -1;
        for(int i = 0; i < r; i++) if(!in[i] && (v == -1 || dist[i] < dist[v])) v = i;
        in[v] = true;
        total += dist[v];
        for(int i = 0; i < r; i++)
            if(!in[i]) dist[i] = min(dist[i], __builtin_popcountll(mask[v] ^ mask[i]));
    }
    cout << total << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

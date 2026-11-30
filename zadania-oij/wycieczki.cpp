// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wycieczki (wyc) - Letni obóz treningowy OIJ 2020, dzień 3

    Obserwacje:
    1. "najszybciej": pierwszy indeks w [L, R] z A_i > V. Drzewo przedziałowe z maksimum -
       schodzimy w dół, pomijając węzły z maksimum <= V (O(log N)).
    2. "najtaniej": najmniejsza para (A_i, i) w [L, R] z A_i > V - para od razu rozstrzyga remis
       na korzyść wcześniejszego dnia. Każdy węzeł drzewa przedziałowego trzyma zbiór par (A_i, i)
       ze swojego przedziału; w O(log N) węzłach pokrywających [L, R] robimy lower_bound((V + 1, 0)).
    3. "zmiana": w O(log N) węzłach na ścieżce do liścia usuwamy starą parę i wstawiamy nową,
       poprawiamy też maksima.
    Złożoność: O((N + Q) log^2 N), pamięć O(N log N).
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

int SZ;
vector<int> mx;                    // maksimum w węźle
vector<set<pair<int, int>>> sets;  // pary (cena, dzień) w węźle

int first(int node, int nl, int nr, int L, int R, int V){ // pierwszy dzień w [L, R] z ceną > V
    if(nr < L || nl > R || mx[node] <= V) return -1;
    if(nl == nr) return nl;
    int mid = (nl + nr) / 2;
    int res = first(2 * node, nl, mid, L, R, V);
    return res != -1 ? res : first(2 * node + 1, mid + 1, nr, L, R, V);
}

void solve(){
    int n, q;
    cin >> n >> q;
    vector<int> a(n);
    SZ = 1;
    while(SZ < n) SZ <<= 1;
    mx.assign(2 * SZ, -1);
    sets.resize(2 * SZ);
    for(int i = 0; i < n; i++){
        cin >> a[i];
        mx[SZ + i] = a[i];
        for(int p = SZ + i; p >= 1; p >>= 1) sets[p].insert({a[i], i});
    }
    for(int p = SZ - 1; p >= 1; p--) mx[p] = max(mx[2 * p], mx[2 * p + 1]);

    while(q--){
        string typ;
        cin >> typ;
        if(typ == "zmiana"){
            int d, c;
            cin >> d >> c;
            d--;
            for(int p = SZ + d; p >= 1; p >>= 1){ sets[p].erase({a[d], d}); sets[p].insert({c, d}); }
            a[d] = c;
            mx[SZ + d] = c;
            for(int p = (SZ + d) >> 1; p >= 1; p >>= 1) mx[p] = max(mx[2 * p], mx[2 * p + 1]);
            continue;
        }
        int l, r, v;
        cin >> l >> r >> v;
        l--; r--;
        int ans = -1;
        if(typ == "najszybciej") ans = first(1, 0, SZ - 1, l, r, v);
        else{ // najtaniej
            pair<int, int> best = {INT_MAX, INT_MAX};
            for(int lo = l + SZ, hi = r + SZ + 1; lo < hi; lo >>= 1, hi >>= 1){
                if(lo & 1){ auto it = sets[lo].lower_bound({v + 1, -1}); if(it != sets[lo].end()) best = min(best, *it); lo++; }
                if(hi & 1){ --hi; auto it = sets[hi].lower_bound({v + 1, -1}); if(it != sets[hi].end()) best = min(best, *it); }
            }
            if(best.first != INT_MAX) ans = best.second;
        }
        if(ans == -1) cout << "NIE" << endl;
        else cout << ans + 1 << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

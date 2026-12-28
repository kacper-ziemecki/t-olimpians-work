// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech f_i(t) = liczba kolejnych dni od dnia i, w ktorych pora t jest pokryta deszczem. Wtedy f_i(t) = f_{i+1}(t) + 1, gdy t jest pokryte w dniu i, a 0 w przeciwnym razie. Odpowiedz dla i to max_t f_i(t).
// 2. Idziemy od dnia n do 1. Na przedzialach dnia i robimy +1, a na lukach miedzy nimi (i poza nimi) zerujemy. Laczna liczba operacji to O(n + m).
// 3. Wspolrzedne kompresujemy do elementarnych odcinkow [C_k, C_{k+1}), na ktorych pokrycie jest stale.
// 4. Drzewo przedzialowe trzyma maksimum. Leniwy tag to para (wyzeruj?, dodaj): zerowanie czysci wczesniejsze dodawanie.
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

int K;
vector<int> mx, ad;
vector<char> zr;
void applyZero(int v){ mx[v] = 0; ad[v] = 0; zr[v] = 1; }
void applyAdd(int v, int a){ mx[v] += a; ad[v] += a; }
void push(int v){
    for(int c : {2 * v, 2 * v + 1}){
        if(zr[v]) applyZero(c);
        if(ad[v]) applyAdd(c, ad[v]);
    }
    zr[v] = 0; ad[v] = 0;
}
// typ 0 = wyzeruj, typ 1 = dodaj 1
void upd(int v, int l, int r, int ql, int qr, int typ){
    if(qr < l || r < ql) return;
    if(ql <= l && r <= qr){
        if(typ == 0) applyZero(v); else applyAdd(v, 1);
        return;
    }
    push(v);
    int m = (l + r) / 2;
    upd(2 * v, l, m, ql, qr, typ);
    upd(2 * v + 1, m + 1, r, ql, qr, typ);
    mx[v] = max(mx[2 * v], mx[2 * v + 1]);
}

void solve(){
    int n, m;
    cin >> n >> m;
    vector<array<int, 3>> iv(m);
    vector<int> C;
    for(auto &e : iv){
        cin >> e[0] >> e[1] >> e[2];
        C.pb(e[1]); C.pb(e[2]);
    }
    sort(C.begin(), C.end());
    C.erase(unique(C.begin(), C.end()), C.end());
    K = (int)C.size() - 1; // elementarne odcinki 0..K-1
    sort(iv.begin(), iv.end());
    vector<int> start(n + 2, m);
    for(int i = m - 1; i >= 0; i--) start[iv[i][0]] = i;
    for(int d = n; d >= 1; d--) start[d] = min(start[d], start[d + 1]);
    mx.assign(4 * max(K, 1), 0); ad.assign(4 * max(K, 1), 0); zr.assign(4 * max(K, 1), 0);
    vector<int> ans(n + 1, 0);
    for(int d = n; d >= 1; d--){
        int prev = 0;
        for(int i = start[d]; i < m && iv[i][0] == d; i++){
            int l = lower_bound(C.begin(), C.end(), iv[i][1]) - C.begin();
            int r = lower_bound(C.begin(), C.end(), iv[i][2]) - C.begin() - 1;
            if(l > prev) upd(1, 0, K - 1, prev, l - 1, 0);
            upd(1, 0, K - 1, l, r, 1);
            prev = r + 1;
        }
        if(prev <= K - 1) upd(1, 0, K - 1, prev, K - 1, 0);
        ans[d] = mx[1];
    }
    for(int d = 1; d <= n; d++) cout << ans[d] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

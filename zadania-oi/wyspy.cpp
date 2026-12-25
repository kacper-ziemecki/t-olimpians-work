// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zamiatamy mape pionowa miotla od lewej i trzymamy poziome boki przeciete przez miotle, posortowane po y.
// 2. Stopien linii brzegowej c ustalamy, gdy miotla dochodzi do jej lewego konca: patrzymy na najblizszy bok pod nia (bok linii c').
// 3. Linia jest podana lewoskretnie, wiec bok w prawo ma wnetrze nad soba. Wtedy c lezy wewnatrz c' i ma stopien o 1 wiekszy. Bok w lewo ma wnetrze pod soba, wiec c lezy obok c' i ma ten sam stopien.
// 4. Gdy pod c nic nie ma, to c ma stopien 1.
// 5. Linie sie nie stykaja, wiec przy tym samym x mozna najpierw ustalic stopnie, potem usunac boki konczace sie, a na koncu dodac nowe.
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

struct bok{
    int x1, x2, y, c; // poziomy bok od x1 do x2 linii c
    bool gora;        // czy wnetrze jest nad bokiem
};

void solve(){
    int n, wyn = 0;
    cin >> n;
    vector<bok> b;
    vector<array<int, 3>> lewe; // (lewy koniec linii, y, numer linii)
    for(int c = 0; c < n; c++){
        int k;
        cin >> k;
        vector<int> t(k);
        for(int &x : t) cin >> x;
        array<int, 3> l = {INT_MAX, 0, c};
        for(int i = 0; i < k; i += 2){
            int p = t[i], q = t[(i + 2) % k], y = t[i + 1];
            b.pb({min(p, q), max(p, q), y, c, p < q});
            l = min(l, {min(p, q), y, c});
        }
        lewe.pb(l);
    }
    sort(lewe.begin(), lewe.end());
    vector<int> pocz(b.size()), kon, st(n);
    iota(pocz.begin(), pocz.end(), 0);
    kon = pocz;
    sort(pocz.begin(), pocz.end(), [&](int i, int j){ return b[i].x1 < b[j].x1; });
    sort(kon.begin(), kon.end(), [&](int i, int j){ return b[i].x2 < b[j].x2; });
    map<int, int> m; // boki przeciete przez miotle: y -> numer boku
    unsigned l = 0, k = 0;
    for(unsigned p = 0; p < pocz.size(); ){
        int x = b[pocz[p]].x1;
        // boki zakonczone przed x
        for(; b[kon[k]].x2 < x; k++) m.erase(b[kon[k]].y);
        for(; l < lewe.size() && lewe[l][0] == x; l++){
            int c = lewe[l][2];
            auto it = m.lower_bound(lewe[l][1]);
            st[c] = 1;
            if(it != m.begin()){
                const bok &d = b[prev(it)->second];
                st[c] = st[d.c] + d.gora;
            }
            wyn = max(wyn, st[c]);
        }
        for(; b[kon[k]].x2 == x; k++) m.erase(b[kon[k]].y);
        for(; p < pocz.size() && b[pocz[p]].x1 == x; p++) m[b[pocz[p]].y] = pocz[p];
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

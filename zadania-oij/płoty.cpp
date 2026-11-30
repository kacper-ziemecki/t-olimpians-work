// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Płoty (plo) - XV OIJ, II etap

    Obserwacje:
    1. Dowolne N - 3 nieprzecinające się przekątne tworzą triangulację, więc wystarczy usunąć
       odcinek, po którego usunięciu żadne dwa odcinki się nie przecinają.
    2. Triangulacja jest maksymalna, więc dodany odcinek e przecina k >= 1 odcinków, a każde
       przecięcie na liście dotyczy e. Jeśli k >= 2, to e ma najwięcej przecięć (pozostałe mają po 1);
       jeśli k = 1, to można usunąć dowolny z dwóch przecinających się odcinków.
       Zatem odpowiedź = odcinek o największej liczbie przecięć.
    3. Odcinki (a, b) i (c, d) (a < b, c < d) przecinają się <=> a < c < b < d lub c < a < d < b.
       Obie liczby zliczamy offline drzewem Fenwicka:
       - a < c < b < d: odcinki o d > b wstawiamy po c (przetwarzając malejąco po b),
       - c < a < d < b: odcinki o c < a wstawiamy po d (przetwarzając rosnąco po a),
       i pytamy o sumę na przedziale (a, b).
    Złożoność: O(N log N) na zestaw.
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

struct Fenwick{
    vector<int> t;
    Fenwick(int n) : t(n + 1, 0) {}
    void add(int i){ for(; i < (int)t.size(); i += i & -i) t[i]++; }
    int sum(int i){ int s = 0; for(; i > 0; i -= i & -i) s += t[i]; return s; }
    int range(int l, int r){ return l > r ? 0 : sum(r) - sum(l - 1); } // suma na [l, r]
};

void solve(){
    int n;
    cin >> n;
    int m = n - 2;
    vector<int> a(m), b(m);
    for(int i = 0; i < m; i++){
        cin >> a[i] >> b[i];
        if(a[i] > b[i]) swap(a[i], b[i]);
    }
    vector<long long> cnt(m, 0);
    vector<int> byB(m), byA(m);
    iota(byB.begin(), byB.end(), 0);
    iota(byA.begin(), byA.end(), 0);
    sort(byB.begin(), byB.end(), [&](int i, int j){ return b[i] > b[j]; });
    sort(byA.begin(), byA.end(), [&](int i, int j){ return a[i] < a[j]; });

    { // a < c < b < d
        Fenwick f(n);
        int p = 0;
        for(int q : byB){
            while(p < m && b[byB[p]] > b[q]) f.add(a[byB[p++]]);
            cnt[q] += f.range(a[q] + 1, b[q] - 1);
        }
    }
    { // c < a < d < b
        Fenwick f(n);
        int p = 0;
        for(int q : byA){
            while(p < m && a[byA[p]] < a[q]) f.add(b[byA[p++]]);
            cnt[q] += f.range(a[q] + 1, b[q] - 1);
        }
    }
    int best = max_element(cnt.begin(), cnt.end()) - cnt.begin();
    cout << a[best] << ' ' << b[best] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    int z;
    cin >> z;
    while(z--) solve();
}

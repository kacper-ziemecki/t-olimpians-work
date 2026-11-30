// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Programy (pro) - XV OIJ, I etap

    Obserwacje:
    1. Szukamy największego skojarzenia program -> płyta, gdzie rozmiar <= pojemność.
    2. Sortujemy programy i płyty rosnąco. Przeglądamy płyty od najmniejszej: jeśli najmniejszy
       jeszcze nieprzeniesiony program mieści się na płycie, zapisujemy go na niej, w przeciwnym
       razie płyta jest bezużyteczna (żaden pozostały program się na niej nie zmieści).
    3. Zapisywanie zawsze najmniejszego programu jest optymalne (argument wymiany:
       mniejszy program pasuje wszędzie tam, gdzie większy).
    Złożoność: O(N log N + M log M).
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
    int n, m;
    cin >> n;
    vector<int> a(n);
    for(int &x : a) cin >> x;
    cin >> m;
    vector<int> b(m);
    for(int &x : b) cin >> x;
    sort(a.begin(), a.end());
    sort(b.begin(), b.end());
    int i = 0; // najmniejszy nieprzeniesiony program
    for(int j = 0; j < m && i < n; j++)
        if(a[i] <= b[j]) i++; // program a[i] ląduje na płycie b[j]
    cout << i << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
